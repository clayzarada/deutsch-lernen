"""Flashcards made right where a mistake shows up (a practice answer, a writing correction), and the Mistake Book's
skill progress read in one go."""
import json

import pytest

from app import ai, db, mistakelink


@pytest.fixture(autouse=True)
def _app(client):
    """The app (and its database) is set up."""


def _set_with_exercise(answer="dem", user=None, correct=None):
    sid = db.ex("INSERT INTO exercise_sets(book_id, chapter_id, title, created_at) VALUES(NULL, NULL, 'Test set', ?)",
                (db.now(),))
    return sid, db.ex("INSERT INTO exercises(set_id, ord, type, topic, instructions, prompt, options, answer, explanation, "
                      "user_answer, correct) VALUES(?, 0, 'fill_blank', 'Dativ articles', 'Ergänzen Sie.', "
                      "'Ich gebe ___ Mann das Buch.', '[]', ?, 'geben + Dativ', ?, ?)", (sid, answer, user, correct))


def test_a_wrong_practice_answer_becomes_one_linked_card(client, monkeypatch):
    monkeypatch.setattr(ai, "grade_answers", lambda items: {i["id"]: {"correct": False, "feedback": "Dativ!"} for i in items})
    sid, eid = _set_with_exercise()
    r = client.post(f"/api/exercise_sets/{sid}/check", json={"answers": {str(eid): "den"}})
    assert r.status_code == 200 and r.json()["new_mistakes"] == 1
    r = client.post(f"/api/exercises/{eid}/card")
    assert r.status_code == 200 and r.json()["added"] == 1
    card = db.q1("SELECT * FROM cards WHERE id=?", (r.json()["card_id"],))
    assert card["type"] == "fix" and "Ich gebe ___ Mann das Buch." in card["front"]
    assert card["back"].startswith("dem") and "You once wrote: den" in card["extra"]
    # The Mistake Book entry knows its card, so neither place makes a second one.
    m = db.q1("SELECT * FROM mistakes WHERE wrong='den' AND question LIKE '%Ich gebe ___ Mann%'")
    assert m["card_id"] == card["id"]
    again = client.post(f"/api/exercises/{eid}/card").json()
    assert again == {"added": 0, "card_id": card["id"]}
    assert client.post("/api/mistakes/cards", json={"ids": [m["id"]]}).json()["added"] == 0


def test_only_a_wrong_answer_makes_a_card(client):
    _, right = _set_with_exercise(user="dem", correct=1)
    _, open_ = _set_with_exercise()
    for eid in (right, open_):
        r = client.post(f"/api/exercises/{eid}/card")
        assert r.status_code == 400
    assert client.post("/api/exercises/999999/card").status_code == 404


def test_writing_corrections_become_cards(client, monkeypatch):
    monkeypatch.setattr(ai, "grade_writing", lambda task, text, level, words: {
        "overall": 50, "passes": False, "verdict": "ok", "criteria": [], "improved": text, "tips": [],
        "corrections": [
            {"original": "mit meine Freundin", "corrected": "mit meiner Freundin", "explanation": "Dativ",
             "topic": "Possessives", "category": "grammar"},
            {"original": "sehr gut", "corrected": "prima", "explanation": "nicer", "topic": "", "category": "style"}]})
    text = "Ich gehe heute mit meine Freundin ins Kino. Der Film war sehr gut und wir haben danach noch lange geredet."
    w = client.post("/api/writing/check", json={"text": text, "title": "Kino", "level": "B1"}).json()
    one = client.post(f"/api/writing/{w['id']}/cards", json={"index": 0}).json()
    assert one["added"] == 1
    card = db.q1("SELECT * FROM cards WHERE id=?", (one["card_ids"][0],))
    assert "Ich gehe heute mit meine Freundin ins Kino." in card["front"] and card["back"].startswith("mit meiner Freundin")
    assert db.q1("SELECT card_id FROM mistakes WHERE wrong='mit meine Freundin'")["card_id"] == card["id"]
    # All of them: the first already has its card; the style note (not in the Mistake Book) gets one too.
    both = client.post(f"/api/writing/{w['id']}/cards", json={}).json()
    assert (both["added"], both["skipped"]) == (1, 1) and both["card_ids"][0] == card["id"]
    assert client.post(f"/api/writing/{w['id']}/cards", json={"index": 7}).status_code == 400


def test_skill_progress_in_one_query_matches_the_old_way():
    t = db.today()
    db.ex("DELETE FROM decl_log")
    db.exmany("INSERT INTO decl_log(key, date, correct) VALUES(?,?,?)",
              [("k:a", "2026-01-01", 1), ("k:a", "2026-01-02", 1), ("k:a", "2026-01-02", 0), ("k:a", "2026-01-03", 1),
               ("k:b", "2026-01-03", 1), ("k:b", "2025-12-30", 1)])
    good = mistakelink.good_dates()
    for skills, since in (([], "2026-01-01"), (["k:a"], "2026-01-01"), (["k:a", "k:b"], "2026-01-01"),
                          (["k:b"], "2025-12-01"), (["k:c"], "2026-01-01")):
        m = {"skills": json.dumps(skills) if skills else None, "last_seen": since + "T10:00:00", "created_at": t}
        assert mistakelink.progress(m, good) == mistakelink.progress(m)
    db.ex("DELETE FROM decl_log")
