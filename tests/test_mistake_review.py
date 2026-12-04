"""Mistake Book re-checks: the ladder, free answer checking, the migration and mistake drills crediting their sources."""
import datetime as dt
import sqlite3

import pytest

from app import ai, db, mistakereview as mr, planner

D0 = dt.date(2026, 3, 2)


@pytest.fixture(autouse=True)
def _app(client):
    """The app (and its database) is set up."""


@pytest.fixture
def day(monkeypatch):
    """Set the study day: day(n) makes it D0 + n days."""
    def set_day(n):
        monkeypatch.setattr(db, "study_date", lambda: D0 + dt.timedelta(days=n))
    set_day(0)
    return set_day


def _add(correct="einen", full_correct="Ich sehe einen Hund.", question="Fill in: Ich sehe ___ Hund.", topic="Akkusativ",
         due=None, created=None):
    return db.ex("INSERT INTO mistakes(source, topic, wrong, correct, full_correct, question, created_at, last_seen, review_due) "
                 "VALUES('practice', ?, 'ein', ?, ?, ?, ?, ?, ?)",
                 (topic, correct, full_correct, question, created or db.now(), created or db.now(),
                  due if due is not None else D0.isoformat()))


def _m(mid):
    return db.q1("SELECT * FROM mistakes WHERE id=?", (mid,))


def _answers():
    return db.q1("SELECT COUNT(*) AS n FROM answers WHERE source='mistakes'")["n"]


def test_ladder_learns_on_the_third_separate_day(day):
    mid = _add()
    before = _answers()
    r = mr.check(mid, "einen")
    assert (r["result"], r["outcome"], r["step"], r["next_in"]) == ("right", "advanced", 1, 1)
    assert _m(mid)["review_due"] == (D0 + dt.timedelta(days=1)).isoformat()
    # A second right answer the same day doesn't move it up.
    r = mr.check(mid, "einen")
    assert (r["outcome"], r["step"]) == ("same_day", 1)
    day(1)
    r = mr.check(mid, "Einen")
    assert (r["outcome"], r["step"], r["next_in"]) == ("advanced", 2, 3)
    assert _m(mid)["review_due"] == (D0 + dt.timedelta(days=4)).isoformat()
    day(4)
    r = mr.check(mid, "einen")
    assert r["outcome"] == "learned"
    m = _m(mid)
    assert (m["status"], m["learned_by"]) == ("learned", "review") and m["learned_at"]
    assert _answers() == before + 4  # every answer counts in the stats
    with pytest.raises(db.UserError):
        mr.check(mid, "einen")


def test_wrong_resets_the_ladder_and_counts_the_mistake(day):
    mid = _add()
    mr.check(mid, "einen")
    day(1)
    r = mr.check(mid, "einem")
    assert (r["result"], r["outcome"], r["step"], r["next_in"]) == ("wrong", "reset", 0, 1)
    m = _m(mid)
    assert m["times"] == 2 and m["review_due"] == (D0 + dt.timedelta(days=2)).isoformat()
    assert r["correct"] == "einen"
    # Missed today: a right answer later the same day doesn't count.
    assert mr.check(mid, "einen")["outcome"] == "same_day"
    day(2)
    assert mr.check(mid, "einen")["step"] == 1


def test_short_answers_accept_alternatives():
    mid = _add(correct="dem|einem", full_correct="")
    assert mr.mode(_m(mid)) == "short"
    assert mr.check(mid, "  Einem. ")["result"] == "right"


def test_sentences_ignore_case_punctuation_and_spaces_then_ask(day):
    mid = _add(correct="Ich habe gestern einen Hund gesehen", full_correct="Ich habe gestern einen Hund gesehen.",
               question="Correct this: Ich habe gestern ein Hund gesehen.")
    assert mr.mode(_m(mid)) == "sentence"
    assert mr.check(mid, "ich habe  gestern einen Hund gesehen!!")["result"] == "right"
    day(1)
    before = _answers()
    r = mr.check(mid, "Ich habe gestern ein Hund gesehen")
    assert r["result"] == "unsure" and _answers() == before  # nothing recorded until the learner grades it
    assert {"w": "ein", "op": "del"} in r["diff"] and {"w": "einen", "op": "ins"} in r["diff"]
    assert {"w": "Hund", "op": "eq"} in r["diff"]
    r = mr.grade(mid, True)
    assert (r["result"], r["outcome"], r["step"]) == ("right", "advanced", 2)
    assert _answers() == before + 1


def test_queue_shows_due_mistakes_only(day):
    due = _add(due=D0.isoformat())
    later = _add(due=(D0 + dt.timedelta(days=3)).isoformat())
    yesterday = (dt.datetime.combine(D0, dt.time(12)) - dt.timedelta(days=1)).isoformat(timespec="seconds")
    undated = _add(due="", created=yesterday)
    db.ex("UPDATE mistakes SET review_due=NULL WHERE id=?", (undated,))
    ids = [i["id"] for i in mr.queue()["items"]]
    assert due in ids and undated in ids and later not in ids
    item = next(i for i in mr.queue()["items"] if i["id"] == due)
    assert "correct" not in item and item["mode"] == "short" and item["question"]


def test_migration_keeps_old_rows_and_spreads_the_first_rechecks(tmp_path, monkeypatch):
    path = tmp_path / "old.db"
    old = sqlite3.connect(path)
    old.executescript("""
      CREATE TABLE mistakes(id INTEGER PRIMARY KEY, source TEXT, topic TEXT, wrong TEXT, correct TEXT, explanation TEXT,
        context TEXT, times INTEGER DEFAULT 1, status TEXT DEFAULT 'open', card_id INTEGER, created_at TEXT, last_seen TEXT);
      CREATE TABLE exercise_sets(id INTEGER PRIMARY KEY, book_id INTEGER, chapter_id INTEGER, title TEXT, created_at TEXT);
      INSERT INTO exercise_sets(title) VALUES('Old set');""")
    old.executemany("INSERT INTO mistakes(id, wrong, correct, status) VALUES(?, 'a', 'b', ?)",
                    [(i, "learned" if i == 7 else "open") for i in range(1, 31)])
    old.commit()
    old.close()
    monkeypatch.setattr(db, "DB_PATH", path)
    db.init()
    rows = db.q("SELECT * FROM mistakes ORDER BY id")
    assert len(rows) == 30 and all(r["wrong"] == "a" for r in rows)
    today = db.study_date()
    for r in rows:
        if r["id"] == 7:
            assert r["review_due"] is None
        else:
            assert r["review_due"] == (today + dt.timedelta(days=r["id"] % 10)).isoformat()
    assert rows[0]["review_step"] == 0
    assert db.q1("SELECT * FROM exercise_sets")["title"] == "Old set"
    assert "mistake_ids" in db.q1("SELECT * FROM exercise_sets")
    db.ex("UPDATE mistakes SET review_due='2099-01-01' WHERE id=1")
    db.init()  # runs once only
    assert db.q1("SELECT review_due FROM mistakes WHERE id=1")["review_due"] == "2099-01-01"


def test_mistake_drill_credits_its_sources_instead_of_adding_mistakes(client, monkeypatch):
    today = db.today()
    a = _add(topic="Akkusativ", due=today)
    b = _add(topic="Dativ", correct="dem", full_correct="Ich helfe dem Mann.", question="Fill in: Ich helfe ___ Mann.",
             due=today)
    items = [{"type": "short_answer", "topic": t, "instructions": "Fill in.", "prompt": p, "options": [], "answer": ans,
              "explanation": ""} for t, p, ans in (("Akkusativ", "Ich kaufe ___ Tisch.", "einen"),
                                                    ("Akkusativ", "Sie hat ___ Bruder.", "einen"),
                                                    ("Dativ", "Ich gebe ___ Kind das Buch.", "dem"),
                                                    ("Dativ", "Er dankt ___ Lehrer.", "dem"))]
    monkeypatch.setattr(ai, "drill_mistakes", lambda rows, count: items)
    monkeypatch.setattr(ai, "grade_answers", lambda todo: {i["id"]: {"correct": False, "feedback": "No."} for i in todo})
    set_id = client.post("/api/mistakes/drill", json={"ids": [a, b], "count": 5}).json()["set_id"]
    ex = client.get(f"/api/exercise_sets/{set_id}").json()["exercises"]
    count = db.q1("SELECT COUNT(*) AS n FROM mistakes")["n"]
    answers = {e["id"]: ("eine" if e["prompt"] == "Sie hat ___ Bruder." else e["answer"]) for e in ex}
    out = client.post(f"/api/exercise_sets/{set_id}/check", json={"answers": answers}).json()
    assert out["new_mistakes"] == 0 and db.q1("SELECT COUNT(*) AS n FROM mistakes")["n"] == count
    assert out["review"] == {"bumped": 1, "credited": 1, "learned": 0}
    assert (_m(a)["times"], _m(a)["review_step"]) == (2, 0)  # missed one Akkusativ item
    assert (_m(b)["times"], _m(b)["review_step"]) == (1, 1)  # every Dativ item right
    # Fixing the wrong one the same day doesn't move the Akkusativ mistake up as well.
    wrong = next(e["id"] for e in ex if e["prompt"] == "Sie hat ___ Bruder.")
    out = client.post(f"/api/exercise_sets/{set_id}/check", json={"answers": {**answers, wrong: "einen"}}).json()
    assert out["review"]["credited"] == 0 and _m(a)["review_step"] == 0


def test_mistakes_api_keeps_its_shape_and_adds_due_count(client):
    _add(due=db.today())
    r = client.get("/api/mistakes").json()
    assert {"mistakes", "topics", "counts", "unlinked", "learned_days", "linked_open"} <= set(r)
    assert r["due_review"] >= 1
    q = client.get("/api/mistakes/review").json()
    assert q["due"] == r["due_review"] and q["items"]
    mid = q["items"][0]["id"]
    assert client.post(f"/api/mistakes/{mid}/check", json={"answer": "zzz"}).json()["result"] in ("wrong", "unsure")
    assert client.get("/api/stats").json()["mistakes_due"] == mr.due_count()


def test_quick_plan_sizes_the_mistake_block_from_due_rechecks():
    for _ in range(9):
        _add(due=db.today())
    due = mr.due_count()
    plan = planner.quick_plan(60)
    block = next(b for b in plan["blocks"] if b["kind"] == "mistakes")
    assert block["sub"] == "review" and block["target_questions"] == min(due, block["minutes"] * 3)


def test_rechecking_before_the_day_is_practice_only(day):
    """'Re-check now' on a mistake that isn't due: right doesn't move it up; wrong still resets it."""
    mid = _add(due=(D0 + dt.timedelta(days=3)).isoformat())
    r = mr.check(mid, 'einen')
    assert (r['result'], r['outcome'], r['step']) == ('right', 'early', 0)
    assert _m(mid)['review_due'] == (D0 + dt.timedelta(days=3)).isoformat()
    r = mr.check(mid, 'eine')
    assert r['outcome'] == 'reset' and _m(mid)['times'] == 2
