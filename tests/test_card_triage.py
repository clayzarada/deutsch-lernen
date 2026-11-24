"""Own cards first, the import cap, suspended cards, and sorting new cards ("Know it" / "Learn it" / "Skip")."""
import datetime as dt
import io
import json
import sqlite3
import tempfile
import zipfile
from pathlib import Path

import pytest

from app import cardsort, db, known, planner
from tests.test_backend_quality import _make_v24_db, other_db  # noqa: F401  (other_db is a fixture)


def _reset(**settings):
    db.init()
    known._init()
    for t in ("cards", "reviews", "known_words"):
        db.ex(f"DELETE FROM {t}")
    for k in ("new_card_order", "imported_new_per_day", "new_cards_per_day"):
        db.ex("DELETE FROM settings WHERE key=?", (k,))
    for k, v in settings.items():
        db.set_setting(k, v)


def _card(front, tags=(), priority=None, **cols):
    cols = {"type": "vocab", "front": front, "back": front.upper(), "tags": json.dumps(list(tags)), **cols}
    if priority is not None:
        cols["priority"] = priority
    return db.ex(f"INSERT INTO cards({', '.join(cols)}) VALUES({', '.join('?' * len(cols))})", tuple(cols.values()))


def _queue(client, **params):
    return [c["front"] for c in client.get("/api/review/queue", params=params).json()["cards"]]


# ---------- the one-time backfill ----------

def test_backfill_sets_priority_from_tags_and_leaves_the_rest_alone(other_db):  # noqa: F811
    path = Path(tempfile.mkdtemp(prefix="dl-prio-")) / "study.db"
    _make_v24_db(path)
    con = sqlite3.connect(path)
    with con:
        con.execute("INSERT INTO cards(id, type, front, back, tags, created_at) VALUES(10,'vocab','ein','a',"
                    "'[\"anki\", \"4000 Words\"]','2026-01-01T10:00:00')")
        con.execute("INSERT INTO cards(id, type, front, back, tags) VALUES(11,'vocab','der Tisch','table','[\"pack:a1-nouns\"]')")
        con.execute("INSERT INTO cards(id, type, front, back, tags) VALUES(12,'vocab','alt','old','[\"pack\", \"Adj\"]')")
        con.execute("INSERT INTO cards(id, type, front, back, tags) VALUES(13,'vocab','Haus','house','[\"course\", \"lesson:x\"]')")
        con.execute("INSERT INTO cards(id, type, front, back, tags) VALUES(14,'fix','x','y','[\"Dativ\", \"mistake-book\"]')")
        con.execute("INSERT INTO cards(id, type, front, back, tags) VALUES(15,'vocab','Packung','pack','not json')")
    before = {r[0]: r for r in con.execute("SELECT * FROM cards")}
    con.close()

    other_db(path)
    cols = {r["name"] for r in db.q("PRAGMA table_info(cards)")}
    assert {"priority", "suspended"} <= cols
    prio = {r["id"]: r["priority"] for r in db.q("SELECT id, priority FROM cards")}
    assert prio == {1: 0, 2: 0, 3: 0, 10: 2, 11: 1, 12: 1, 13: 0, 14: 0, 15: 0}
    assert all(r["suspended"] == 0 for r in db.q("SELECT suspended FROM cards"))
    after = db.q("SELECT * FROM cards WHERE id >= 10")
    for r in after:  # nothing but the new columns changed (the AI-tag and FSRS migrations skip these cards)
        old = before[r["id"]]
        assert [r[k] for k in ("book_id", "chapter_id", "type", "front", "back", "extra", "tags", "due", "interval",
                               "ease", "reps", "lapses", "created_at")] == list(old[1:14])
    assert db.q1("SELECT value FROM settings WHERE key='migrated_card_priority'")
    # Runs once: a card changed later keeps its priority across restarts.
    db.ex("UPDATE cards SET priority=0 WHERE id=10")
    db.init()
    assert db.q1("SELECT priority FROM cards WHERE id=10")["priority"] == 0


def test_new_cards_from_each_source_get_their_priority(client):
    _reset()
    from app import packs
    pid = packs.PACKS[0][0]
    packs.add(pid)
    assert {r["priority"] for r in db.q("SELECT priority FROM cards")} == {1}
    added = client.post("/api/cards", json={"front": "mein Wort", "back": "my word"}).json()
    assert added["priority"] == 0 and added["suspended"] == 0


# ---------- the new-card queue ----------

def test_own_cards_come_before_anki_cards_even_with_higher_ids(client):
    _reset(new_cards_per_day="3")
    for w in ("ein", "zu", "nicht", "und"):
        _card(w, ["anki"], priority=2)
    _card("der Tisch", ["pack:x"], priority=1)
    _card("die Kündigung", ["ai"], priority=0)
    assert _queue(client) == ["die Kündigung", "der Tisch", "ein"]
    db.set_setting("new_card_order", "added")
    assert _queue(client) == ["ein", "zu", "nicht"]


def test_the_cap_on_imported_cards_is_respected(client):
    _reset(new_cards_per_day="5", imported_new_per_day="2")
    ids = [_card(w, ["anki"], priority=2) for w in ("ein", "zu", "nicht", "und")]
    _card("das Gehalt", [], priority=0)
    assert _queue(client) == ["das Gehalt", "ein", "zu"]
    assert planner.card_counts()["new_available"] == 3
    client.post(f"/api/review/{ids[0]}", json={"grade": 3})  # one imported card started today
    assert _queue(client) == ["das Gehalt", "zu"]
    assert planner.card_counts()["new_available"] == 2
    assert _queue(client, extra_new=10)[-2:] == ["nicht", "und"]  # "learn more now" may go past the cap
    db.set_setting("imported_new_per_day", "")
    assert _queue(client) == ["das Gehalt", "zu", "nicht", "und"]


# ---------- suspended cards ----------

def test_suspended_cards_are_left_out_of_queue_counts_known_words_and_export(client):
    _reset()
    _card("der Hund", interval=30, reps=5, due="2000-01-01T00:00:00", suspended=1)
    _card("die Katze", suspended=1)
    _card("das Pferd")
    assert _queue(client) == ["das Pferd"]
    assert _queue(client, ahead=1) == ["das Pferd"]
    cc = planner.card_counts()
    assert (cc["due"], cc["new_total"], cc["new_available"], cc["total"]) == (0, 1, 1, 1)
    q = client.get("/api/review/queue").json()["scope"]
    assert (q["total"], q["new"]) == (1, 1)
    assert planner.card_stats()["deck"]["total"] == 1
    assert sum(f["due"] for f in planner.card_stats()["forecast"]) == 0
    assert "Hund" not in known.statuses() and "Katze" not in known.statuses()
    # Anki export leaves suspended cards out; Browse still lists them so they can be brought back.
    z = zipfile.ZipFile(io.BytesIO(client.get("/api/anki/export").content))
    with tempfile.TemporaryDirectory() as tmp:
        p = Path(tmp) / "c.anki2"
        p.write_bytes(z.read("collection.anki2"))
        con = sqlite3.connect(p)
        fronts = [r[0].split("\x1f")[0] for r in con.execute("SELECT flds FROM notes")]
        con.close()
    assert fronts == ["das Pferd"]
    assert len(client.get("/api/cards").json()) == 3
    hund = db.q1("SELECT id FROM cards WHERE front='der Hund'")["id"]
    assert client.put(f"/api/cards/{hund}/suspend", json={"suspended": False}).json()["suspended"] == 0
    assert known.statuses()["Hund"] == known.KNOWN


# ---------- sorting new cards ----------

def test_know_it_retires_the_card_as_known_without_a_review(client):
    _reset()
    cid = _card("der Hund", ["anki"], priority=2)
    r = client.get("/api/cards/triage").json()
    assert r["left"] == 1 and r["cards"][0]["front"] == "der Hund"
    res = client.post("/api/cards/triage", json={"id": cid, "action": "known"})
    assert res.status_code == 200
    c = db.q1("SELECT * FROM cards WHERE id=?", (cid,))
    assert c["interval"] >= 21 and c["reps"] >= 1 and c["stability"] == c["interval"] and 1 <= c["difficulty"] <= 10
    days = (dt.datetime.fromisoformat(c["due"]) - dt.datetime.now()).days
    assert 29 <= days <= 60
    assert db.q1("SELECT COUNT(*) AS n FROM reviews")["n"] == 0
    assert known.statuses()["Hund"] == known.KNOWN
    assert client.get("/api/cards/triage").json()["left"] == 0
    # Reviewing it later works like any mature card.
    nxt = client.post(f"/api/review/{cid}", json={"grade": 3}).json()["card"]
    assert nxt["interval"] >= 1


@pytest.mark.parametrize("action", ["known", "learn", "skip"])
def test_undo_restores_the_card_exactly(client, action):
    _reset()
    cid = _card("zu", ["anki"], priority=2)
    before = db.q1("SELECT * FROM cards WHERE id=?", (cid,))
    undo = client.post("/api/cards/triage", json={"id": cid, "action": action}).json()["undo"]
    assert db.q1("SELECT * FROM cards WHERE id=?", (cid,)) != before
    assert client.post("/api/cards/triage-undo", json=undo).status_code == 200
    assert db.q1("SELECT * FROM cards WHERE id=?", (cid,)) == before


def test_learn_it_moves_to_the_front_and_skip_suspends(client):
    _reset(new_cards_per_day="2")
    a, b, c = (_card(w, ["anki"], priority=2) for w in ("ein", "zu", "nicht"))
    _card("mein Wort", priority=0)
    client.post("/api/cards/triage", json={"id": c, "action": "learn"})
    client.post("/api/cards/triage", json={"id": a, "action": "skip"})
    assert _queue(client) == ["nicht", "mein Wort"]
    assert db.q1("SELECT suspended FROM cards WHERE id=?", (a,))["suspended"] == 1
    left = client.get("/api/cards/triage", params={"source": 2}).json()
    assert [x["front"] for x in left["cards"]] == ["zu"] and left["left"] == 1  # sorted cards are done
    assert client.get("/api/cards/triage", params={"after": b}).json()["cards"][0]["front"] == "mein Wort"


def test_bad_triage_requests_get_a_400(client):
    _reset()
    cid = _card("ein", interval=3, reps=1, due="2030-01-01T00:00:00")
    assert client.post("/api/cards/triage", json={"id": cid, "action": "known"}).status_code == 400  # not new
    assert client.post("/api/cards/triage", json={"id": cid, "action": "explode"}).status_code == 400
    assert client.post("/api/cards/triage", json={}).status_code == 400
    assert client.post("/api/cards/triage", json={"id": 999999, "action": "skip"}).status_code == 404
    assert client.post("/api/cards/triage-undo", json={"card_id": cid, "prev": {"front": "x"}}).status_code == 400
