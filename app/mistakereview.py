"""Re-checks for the Mistake Book: each open mistake's original question comes back on a short ladder (1 day, then
3 days, then 7) until it has been answered right on three separate study days, and then it counts as learned.
A wrong answer starts the ladder again. Mistake drills (AI exercise sets made from mistakes) credit the mistakes
they came from instead of adding new ones.

Everything here is free: short answers are checked against the stored answer, longer ones are compared word by word
and, if they differ, the learner decides whether theirs was right too."""
import datetime as dt
import difflib
import json
import re

from . import db

INTERVALS = (1, 3, 7)  # days until the next re-check after the 1st, 2nd and 3rd right day
LEARNED_STEPS = 3      # right on this many separate study days = learned
SHORT_WORDS = 3        # answers up to this many words are checked instantly


def norm(s):
    """Like main._norm: lower case, punctuation and extra spaces ignored."""
    return re.sub(r"[\s.,!?;:\"'„“”]+", " ", (s or "").lower()).strip()


def _day(offset=0):
    return (db.study_date() + dt.timedelta(days=offset)).isoformat()


# A mistake saved before re-checks existed (or since, without a date yet) is first due the day after it was made.
DUE = f"COALESCE(review_due, date(created_at, '-{db.DAY_START_HOUR} hours', '+1 day'), '0000-00-00')"


def _alternatives(m):
    return [a.strip() for a in (m["correct"] or "").split("|") if a.strip()]


def mode(m):
    """'short' when every accepted answer is a few words (checked instantly), else 'sentence'."""
    alts = _alternatives(m)
    return "short" if alts and all(len(a.split()) <= SHORT_WORDS for a in alts) else "sentence"


def due_count():
    return db.q1(f"SELECT COUNT(*) AS n FROM mistakes WHERE status='open' AND {DUE} <= ?", (_day(),))["n"]


def learned_this_week():
    today = db.study_date()
    monday = (today - dt.timedelta(days=today.weekday())).isoformat()
    return db.q1("SELECT COUNT(*) AS n FROM mistakes WHERE status='learned' AND learned_at IS NOT NULL "
                 "AND date(learned_at, ?) >= ?", (f"-{db.DAY_START_HOUR} hours", monday))["n"]


def queue():
    """The mistakes due for a re-check today, the longest-waiting first. Answers are not included."""
    rows = db.q(f"SELECT id, topic, question, wrong, correct, source, times, review_step FROM mistakes "
                f"WHERE status='open' AND {DUE} <= ? ORDER BY {DUE}, id", (_day(),))
    items = [{**{k: v for k, v in r.items() if k != "correct"}, "review_step": r["review_step"] or 0, "mode": mode(r)}
             for r in rows]
    return {"items": items, "due": len(items), "learned_week": learned_this_week(), "steps": LEARNED_STEPS}


def _get(mid):
    m = db.q1("SELECT * FROM mistakes WHERE id=?", (mid,))
    if not m or m["status"] != "open":
        raise db.UserError("This mistake isn't open any more.")
    return m


def _diff(user, model):
    """Word-level diff of the learner's answer against the model answer: [{"w": word, "op": "eq"|"del"|"ins"}],
    where "del" words are only in the learner's answer and "ins" words only in the model answer."""
    a, b = user.split(), model.split()
    sm = difflib.SequenceMatcher(None, [norm(w) for w in a], [norm(w) for w in b], autojunk=False)
    out = []
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == "equal":
            out += [{"w": w, "op": "eq"} for w in b[j1:j2]]
            continue
        out += [{"w": w, "op": "del"} for w in a[i1:i2]]
        out += [{"w": w, "op": "ins"} for w in b[j1:j2]]
    return out


def _model_answer(m, user):
    """The stored answer closest to what the learner wrote (the full sentence or one of the short answers)."""
    cands = [c for c in [(m["full_correct"] or "").strip(), *_alternatives(m)] if c]
    if not cands:
        return ""
    return max(cands, key=lambda c: difflib.SequenceMatcher(None, norm(user), norm(c)).ratio())


def _matches(m, user):
    u = norm(user)
    return bool(u) and u in {norm(c) for c in [*_alternatives(m), m["full_correct"] or ""] if norm(c)}


def _answer_info(m, user):
    model = _model_answer(m, user)
    return {"correct": m["correct"], "full_correct": m["full_correct"] or "", "model": model,
            "diff": _diff(user, model) if model else []}


def _step(m, right):
    """Move a mistake up the ladder (once per study day) or back to the start. Returns the outcome code:
    'learned', 'advanced', 'same_day' (already counted today) or 'reset'."""
    today, ts = _day(), db.now()
    if not right:
        db.ex("UPDATE mistakes SET review_step=0, review_due=?, reviewed_on=?, times=times+1, last_seen=? WHERE id=?",
              (_day(1), today, ts, m["id"]))
        return "reset"
    if m["reviewed_on"] == today:
        return "same_day"
    step = (m["review_step"] or 0) + 1
    if step >= LEARNED_STEPS:
        db.ex("UPDATE mistakes SET review_step=?, reviewed_on=?, review_due=NULL, status='learned', learned_at=?, "
              "learned_by='review' WHERE id=?", (step, today, ts, m["id"]))
        return "learned"
    db.ex("UPDATE mistakes SET review_step=?, reviewed_on=?, review_due=? WHERE id=?",
          (step, today, _day(INTERVALS[step - 1]), m["id"]))
    return "advanced"


def _record(m, right):
    """One answer to a re-check: counted in the answers log (stats, plan progress) and on the ladder."""
    db.ex("INSERT INTO answers(source, topic, correct, ts, date) VALUES(?,?,?,?,?)",
          ("mistakes", m["topic"], 1 if right else 0, db.now(), db.today()))
    # Re-checking a mistake before its day (e.g. "Re-check now" from the list) is practice: a right answer doesn't
    # move it up the ladder, so the spacing still does its work. A wrong answer counts as usual.
    early = right and m["reviewed_on"] != _day() and (m["review_due"] or "") > _day()
    outcome = "early" if early else _step(m, right)
    fresh = db.q1("SELECT review_step, review_due FROM mistakes WHERE id=?", (m["id"],))
    next_in = (dt.date.fromisoformat(fresh["review_due"]) - db.study_date()).days if fresh["review_due"] else None
    return {"result": "right" if right else "wrong", "outcome": outcome, "step": fresh["review_step"] or 0,
            "steps": LEARNED_STEPS, "next_in": next_in, "learned_week": learned_this_week(), "due": due_count()}


def check(mid, answer):
    """Short answers are marked at once; a sentence that isn't the same as the stored one comes back as 'unsure',
    with the model answer and a word diff, for the learner to grade."""
    m = _get(mid)
    answer = (answer or "").strip()
    info = _answer_info(m, answer)
    if _matches(m, answer):
        return {**_record(m, True), **info}
    if mode(m) == "short" or not answer:
        return {**_record(m, False), **info}
    return {"result": "unsure", **info}


def grade(mid, right):
    """The learner's own verdict on a sentence answer."""
    return _record(_get(mid), bool(right))


def credit_drill(mistake_ids, exercises, checked_ids):
    """A mistake drill was checked. Wrong answers count against the source mistakes on the same topic (all of them
    when no source has that topic) instead of becoming new mistakes; a topic whose answers are now all right counts as
    one good re-check day for its sources. Only topics answered in this check count. Returns
    {"bumped": n, "credited": n, "learned": n}."""
    ids = [int(i) for i in mistake_ids or []]
    if not ids:
        return {"bumped": 0, "credited": 0, "learned": 0}
    marks = ",".join("?" * len(ids))
    sources = db.q(f"SELECT id, topic FROM mistakes WHERE status='open' AND id IN ({marks})", ids)

    def targets(topic):
        same = [s["id"] for s in sources if norm(s["topic"]) == norm(topic)]
        return same or [s["id"] for s in sources]

    by_topic = {}
    for e in exercises:
        by_topic.setdefault(e["topic"] or "", []).append(e)
    wrong, good = set(), set()
    for topic, items in by_topic.items():
        if not any(e["id"] in checked_ids for e in items):
            continue
        if any(e["correct"] == 0 and e["id"] in checked_ids for e in items):
            wrong.update(targets(topic))
        elif all(e["correct"] == 1 for e in items):
            good.update(targets(topic))
    out = {"bumped": 0, "credited": 0, "learned": 0}
    for mid in wrong:  # wrong first: a source missed today doesn't also move up today
        _step(db.q1("SELECT * FROM mistakes WHERE id=?", (mid,)), False)
        out["bumped"] += 1
    for mid in good - wrong:
        outcome = _step(db.q1("SELECT * FROM mistakes WHERE id=?", (mid,)), True)
        out["credited"] += outcome in ("advanced", "learned")
        out["learned"] += outcome == "learned"
    return out


def parse_ids(raw):
    try:
        ids = json.loads(raw) if raw else []
    except ValueError:
        return []
    return [int(i) for i in ids if str(i).lstrip("-").isdigit()] if isinstance(ids, list) else []
