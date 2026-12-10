"""Plan blocks count only their own kind of work, course steps and texts can be targets, unfinished blocks carry
over to the next study day, and the coach sees which kinds keep being skipped."""
import datetime as dt
import json
import re

import pytest

from app import ai, db, planner


def _ago(minutes=1):
    return (dt.datetime.now() - dt.timedelta(minutes=minutes)).isoformat(timespec="seconds")


def _plan(blocks, date=None):
    """A fresh plan; work logged by earlier tests is cleared so it can't fall inside a block's window."""
    for table in ("plans", "answers", "reviews", "writings"):
        db.ex(f"DELETE FROM {table}")
    return db.ex("INSERT INTO plans(date, data, created_at) VALUES(?,?,?)",
                 (date or db.today(), json.dumps({"summary": "test", "blocks": blocks, "minutes": 30}), db.now()))


def _active(kind, **targets):
    return {"kind": kind, "title": f"{kind} block", "minutes": 15, "instructions": "", "why": "",
            "status": "active", "started_at": _ago(), "done_at": None, **targets}


def _answers(source, n, set_id=None):
    db.exmany("INSERT INTO answers(source, topic, correct, ts, date, set_id) VALUES(?,?,?,?,?,?)",
              [(source, "t", 1, db.now(), db.today(), set_id)] * n)


def _today(client):
    return client.get("/api/plan/today").json()


def test_declension_block_ignores_verbs_answers(client):
    """Nov 22: a Planet Ein block was ticked off by 178 Verbs answers. Only declension work counts now."""
    _plan([_active("declensions", title="Planet Ein: Briefing, Charts, Drill", target_questions=30)])
    _answers("verbs", 178)
    b = _today(client)["blocks"][0]
    assert b["status"] == "active" and not b.get("auto_done")
    assert b["progress"]["questions"] == 0 and "cards" not in b["progress"]
    _answers("declension", 30)
    b = _today(client)["blocks"][0]
    assert b["status"] == "done" and b["auto_done"] and b["progress"]["questions"] == 30


def test_two_blocks_dont_share_answers(client):
    _plan([_active("declensions", target_questions=5), _active("verbs", target_questions=5)])
    _answers("verbs", 5)
    blocks = _today(client)["blocks"]
    assert [b["status"] for b in blocks] == ["active", "done"]


def test_course_step_on_the_right_stage_completes_target_steps(client):
    db.ex("DELETE FROM decl_progress WHERE stage IN ('ein', 'nom')")
    try:
        _plan([_active("declensions", stage="ein", target_steps=1)])
        db.ex("INSERT INTO decl_progress(stage, step, done_at) VALUES('nom', 'learn', ?)", (db.now(),))
        b = _today(client)["blocks"][0]
        assert b["status"] == "active" and b["progress"]["steps"] == 0
        assert b["progress"]["stage"] == {"id": "ein", "planet": "Planet Ein", "title": "ein, kein, mein",
                                          "done": 0, "total": len(planner.course.DECL.steps_of(planner.course.DECL.STAGE["ein"]))}
        db.ex("INSERT INTO decl_progress(stage, step, done_at) VALUES('ein', 'learn', ?)", (db.now(),))
        b = _today(client)["blocks"][0]
        assert b["status"] == "done" and b["auto_done"] and b["progress"]["steps"] == 1
        assert b["progress"]["stage"]["done"] == 1
    finally:
        db.ex("DELETE FROM decl_progress WHERE stage IN ('ein', 'nom')")


def test_writing_block_completes_after_a_graded_text(client, monkeypatch):
    monkeypatch.setattr(ai, "grade_writing", lambda task, text, level, words: {
        "overall": 72, "corrections": [], "criteria": [], "passes": True, "summary": "ok"})
    _plan([_active("writing", target_writings=1)])
    _answers("verbs", 20)
    db.ex("INSERT INTO reviews(card_id, grade, seconds, was_new, ts, date) VALUES(0, 3, 5, 0, ?, ?)", (db.now(), db.today()))
    b = _today(client)["blocks"][0]
    assert b["status"] == "active" and b["progress"]["writings"] == 0 and "questions" not in b["progress"]
    text = "Hallo Max, mein Bus hat leider Verspätung. Ich komme etwa zwanzig Minuten später. Treffen wir uns direkt im Café am Markt?"
    r = client.post("/api/writing/check", json={"text": text, "title": "Ich komme später", "level": "A2"})
    assert r.status_code == 200, r.text
    b = _today(client)["blocks"][0]
    assert b["status"] == "done" and b["auto_done"]
    assert b["progress"]["writings"] == 1 and b["progress"]["words"] == r.json()["words"]


def test_flashcard_block_counts_reviews_only(client):
    _plan([_active("flashcards", target_cards=3)])
    _answers("declension", 50)
    b = _today(client)["blocks"][0]
    assert b["status"] == "active" and b["progress"]["cards"] == 0 and "questions" not in b["progress"]
    db.exmany("INSERT INTO reviews(card_id, grade, seconds, was_new, ts, date) VALUES(0, 3, 5, 0, ?, ?)",
              [(db.now(), db.today())] * 3)
    assert _today(client)["blocks"][0]["status"] == "done"


def test_mistake_drills_count_for_mistakes_not_practice(client):
    drill = db.ex("INSERT INTO exercise_sets(book_id, chapter_id, title, created_at) VALUES(NULL, NULL, 'Mistake drill: Dativ', ?)",
                  (db.now(),))
    _plan([_active("practice", target_questions=4), _active("mistakes", target_questions=4)])
    _answers("practice", 3, set_id=drill)
    _answers("mistakes", 1)  # the Mistake Book's re-check
    practice, mistakes = _today(client)["blocks"]
    assert practice["progress"]["questions"] == 0 and practice["status"] == "active"
    assert mistakes["progress"]["questions"] == 4 and mistakes["status"] == "done"


def test_practice_answers_remember_their_set(client):
    sid = db.ex("INSERT INTO exercise_sets(book_id, chapter_id, title, created_at) VALUES(NULL, NULL, 'Set', ?)", (db.now(),))
    eid = db.ex("INSERT INTO exercises(set_id, ord, type, topic, instructions, prompt, options, answer, explanation) "
                "VALUES(?, 0, 'gap', 'Dativ', '', 'mit ___ Mann', '[]', 'dem', '')", (sid,))
    assert client.post(f"/api/exercise_sets/{sid}/check", json={"answers": {str(eid): "dem"}}).status_code == 200
    assert db.q1("SELECT set_id FROM answers WHERE source='practice' ORDER BY id DESC LIMIT 1")["set_id"] == sid


def test_old_plan_without_new_fields_still_renders(client):
    _plan([{"kind": "reader", "title": "Read", "minutes": 10, "target_pages": 2, "target_questions": 3,
            "status": "active", "started_at": _ago()},
           {"kind": "video", "title": "Watch", "minutes": 10, "target_questions": 5, "status": "active", "started_at": _ago()},
           {"kind": "verbs", "title": "Verbs", "minutes": 10, "target_questions": 2, "status": "todo"}])
    _answers("verbs", 10)
    r = client.get("/api/plan/today")
    assert r.status_code == 200
    reader, video, verbs = r.json()["blocks"]
    assert reader["progress"]["pages"] == 0 and reader["status"] == "active"
    assert video["status"] == "active" and set(video["progress"]) == {"minutes"}  # minutes only, ticked off by hand
    assert verbs["progress"] is None and verbs["status"] == "todo"


def test_leftovers_carry_and_drop(client):
    yesterday = (db.study_date() - dt.timedelta(days=1)).isoformat()
    blocks = [{"kind": k, "title": f"{k} y", "minutes": 10, "status": s, "started_at": None, "done_at": None}
              for k, s in (("reader", "done"), ("writing", "todo"), ("verbs", "skipped"), ("flashcards", "active"))]
    blocks[3]["started_at"] = _ago(60 * 20)
    old = _plan(blocks, date=yesterday)
    lo = client.get("/api/plan/leftovers").json()
    assert lo["yesterday"] and lo["plan_id"] == old
    assert [(b["idx"], b["kind"]) for b in lo["blocks"]] == [(1, "writing"), (3, "flashcards")]

    r = client.post(f"/api/plan/{old}/blocks/3/carry", json={"action": "add"}).json()
    assert [b["idx"] for b in r["leftovers"]["blocks"]] == [1]
    copy = r["plan"]["blocks"][-1]
    assert r["plan"]["date"] == db.today()
    assert copy["kind"] == "flashcards" and copy["status"] == "todo" and copy["started_at"] is None
    assert copy["carried_from"] == yesterday and copy["progress"] is None

    r = client.post(f"/api/plan/{old}/blocks/1/carry", json={"action": "drop"}).json()
    assert r["leftovers"]["blocks"] == [] and len(r["plan"]["blocks"]) == 1
    assert client.get("/api/plan/leftovers").json()["blocks"] == []
    assert client.post(f"/api/plan/{r['plan']['id']}/blocks/0/carry", json={"action": "add"}).status_code == 400

    # dropped counts as skipped; carried over isn't held against the kind
    counts = planner.kind_skips()
    assert counts["writing"] == {"planned": 1, "skipped": 1, "undone": 0}
    assert counts["flashcards"] == {"planned": 1, "skipped": 0, "undone": 0}
    assert counts["verbs"]["skipped"] == 1


def test_skip_counts_in_context_and_quick_plan_shrinks_writing(client, monkeypatch):
    db.ex("DELETE FROM plans")
    db.ex("DELETE FROM writings")
    for i in range(1, 5):
        day = (db.study_date() - dt.timedelta(days=i)).isoformat()
        db.ex("INSERT INTO plans(date, data, created_at) VALUES(?,?,?)", (day, json.dumps({"summary": "", "blocks": [
            {"kind": "writing", "title": "Brief", "minutes": 20, "status": "skipped" if i % 2 else "todo"},
            {"kind": "flashcards", "title": "Cards", "minutes": 10, "status": "done"}]}), db.now()))
    ctx = planner.build_context()
    assert ctx["skipped_blocks_by_kind"]["writing"] == {"planned": 4, "skipped": 2, "undone": 2}
    assert ctx["skipped_blocks_by_kind"]["flashcards"] == {"planned": 4, "skipped": 0, "undone": 0}

    monkeypatch.setenv("ANTHROPIC_API_KEY", "test-key-not-used")
    monkeypatch.setattr(planner, "card_counts", lambda: {"due": 0, "new_available": 0, "new_total": 0, "total": 0})
    monkeypatch.setattr(ai, "call", lambda *a, **k: pytest.fail("the quick plan must not call the AI"))
    blocks = client.post("/api/plan/quick", json={"minutes": 120}).json()["blocks"]
    w = next(b for b in blocks if b["kind"] == "writing")
    assert w["target_writings"] == 1 and w["minutes"] == 8 and "skipped 4 times" in w["why"]
    assert re.search(r"etwa \d+ Wörter", w["instructions"])  # which task comes up depends on the date

    db.ex("DELETE FROM plans WHERE date<?", (db.today(),))
    w = next(b for b in client.post("/api/plan/quick", json={"minutes": 120}).json()["blocks"] if b["kind"] == "writing")
    assert w["minutes"] > 8 and "skipped" not in w["why"]


def test_quick_plan_course_blocks_target_steps(client, monkeypatch):
    monkeypatch.setattr(planner, "card_counts", lambda: {"due": 0, "new_available": 0, "new_total": 0, "total": 0})
    plan = client.post("/api/plan/quick", json={"minutes": 60}).json()
    course_blocks = [b for b in plan["blocks"] if b["kind"] in ("declensions", "verbs") and b.get("stage")]
    assert course_blocks
    for b in course_blocks:
        assert b["target_steps"] >= 1 and not b.get("target_questions")


def test_generated_writing_block_gets_a_text_target(client, monkeypatch):
    monkeypatch.setattr(ai, "make_plan", lambda ctx, minutes, note: {"summary": "s", "learner_profile": "", "blocks": [
        {"kind": "writing", "title": "Brief", "instructions": "x", "why": "", "minutes": 20, "target_writings": 0,
         "target_steps": 0, "stage": ""},
        {"kind": "declensions", "title": "Ein", "instructions": "x", "why": "", "minutes": 15, "target_writings": 0,
         "target_steps": 2, "stage": "ein"},
        {"kind": "verbs", "title": "V", "instructions": "x", "why": "", "minutes": 15, "target_steps": 1, "stage": "nope"}]})
    blocks = client.post("/api/plan/generate", json={"minutes": 50}).json()["blocks"]
    assert blocks[0]["target_writings"] == 1 and "stage" not in blocks[0]
    assert blocks[1]["stage"] == "ein" and blocks[1]["target_steps"] == 2 and "target_writings" not in blocks[1]
    assert "stage" not in blocks[2] and blocks[2]["target_steps"] == 1
