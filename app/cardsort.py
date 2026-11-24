"""Which new flashcards come first, and the quick "I know these" sort for big decks.

Every card has a priority that says where it came from:
  0 = the learner's own (written by hand, AI cards for a chapter, words from the textbook, Mistake Book fixes, the
      course's lesson, declension and verb cards)
  1 = a ready-made deck from the library (packs.py)
  2 = an imported deck, such as Anki's "4000 German Words by Frequency"
 -1 = picked with "Learn it" while sorting new cards: comes before everything else
New cards come out by priority, then in the order they were added ("own_first", the default), or only in the
order they were added ("added"). "imported_new_per_day" can cap how many imported cards start each day.

Suspended cards ("Skip" while sorting) stay in the deck but never come up for review and count for nothing.

Sorting new cards: the learner sees only the front and answers "Know it", "Learn it" or "Skip". "Know it" retires
the card as known: it gets the schedule of a mature card (FSRS stability = interval, 30-60 days, so the chance of
remembering it is 90% on the day it comes back) without a review in the log, so daily counts and retention stay
honest. Every action returns what the card was before, so it can be undone.
"""
import datetime as dt
import json
import random

from fastapi import APIRouter, HTTPException

from . import db, srs

OWN, LIBRARY, IMPORTED, BOOSTED = 0, 1, 2, -1
ACTIVE = "COALESCE(suspended, 0) = 0"  # SQL: the card isn't suspended
KNOWN_DAYS = (30, 60)  # a card sorted as known comes back once, somewhere in this window
TRIAGE_BATCH = 100
# What a sort action can change, and so what undo puts back.
TRIAGE_COLS = ("ease", "interval", "reps", "lapses", "due", "stability", "difficulty", "priority", "suspended")

router = APIRouter()


# ---------- where a card came from ----------

def priority_for_tags(tags):
    """The priority of a card from its tags (a JSON list): Anki imports carry "anki", library packs "pack:<id>"
    (very old pack cards just "pack"); everything else is the learner's own."""
    try:
        names = {str(t) for t in json.loads(tags or "[]")}
    except (TypeError, ValueError):
        return OWN
    if "anki" in names:
        return IMPORTED
    if "pack" in names or any(t.startswith("pack:") for t in names):
        return LIBRARY
    return OWN


def add_columns(conn):
    """cards.priority and cards.suspended (db._migrate), then a one-time backfill of priority from the tags.
    New cards get 0 unless their source says otherwise (packs.py, ankiimport.py)."""
    cols = {r[1] for r in conn.execute("PRAGMA table_info(cards)")}
    for col in ("priority", "suspended"):
        if col not in cols:
            conn.execute(f"ALTER TABLE cards ADD COLUMN {col} INTEGER DEFAULT 0")
    if not conn.execute("SELECT 1 FROM settings WHERE key='migrated_card_priority'").fetchone():
        rows = conn.execute("SELECT id, tags FROM cards WHERE tags LIKE '%anki%' OR tags LIKE '%pack%'").fetchall()
        conn.executemany("UPDATE cards SET priority=? WHERE id=?",
                         [(p, r[0]) for r in rows if (p := priority_for_tags(r[1])) != OWN])
        conn.execute("INSERT INTO settings(key, value) VALUES('migrated_card_priority', '1')")


# ---------- the new-card queue ----------

def imported_left(settings=None):
    """How many more imported cards may start today, or None when there's no cap."""
    s = settings or db.get_settings()
    try:
        cap = int(str(s.get("imported_new_per_day") or "").strip())
    except ValueError:
        return None
    done = db.q1("SELECT COUNT(*) AS n FROM reviews r JOIN cards c ON c.id = r.card_id "
                 "WHERE r.date=? AND r.was_new=1 AND c.priority=?", (db.today(), IMPORTED))["n"]
    return max(0, cap - done)


def startable(scope="", args=(), settings=None):
    """New cards that may start today in this scope, before the daily limit: all of them, except that imported
    ones are held to their cap."""
    left = imported_left(settings)
    n = db.q1("SELECT COUNT(*) AS n, COALESCE(SUM(priority = ?), 0) AS imp FROM cards "
              f"WHERE due IS NULL AND {ACTIVE}" + scope, (IMPORTED, *args))
    return n["n"] if left is None else n["n"] - n["imp"] + min(n["imp"], left)


def new_cards(scope, args, limit, extra=0, settings=None):
    """The new cards to show today, in order. `extra` new cards asked for beyond the limit may also go past the
    cap on imported cards."""
    s = settings or db.get_settings()
    order = "id" if s.get("new_card_order") == "added" else "priority, id"
    left = imported_left(s)
    sql = f"SELECT * FROM cards WHERE due IS NULL AND {ACTIVE}" + scope
    if left is None:
        return db.q(sql + f" ORDER BY {order} LIMIT ?", [*args, limit])
    others = db.q(sql + f" AND priority != ? ORDER BY {order} LIMIT ?", [*args, IMPORTED, limit])
    imported = db.q(sql + " AND priority = ? ORDER BY id LIMIT ?", [*args, IMPORTED, min(limit, left + extra)])
    key = (lambda c: c["id"]) if order == "id" else (lambda c: (c["priority"] or 0, c["id"]))
    return sorted(others + imported, key=key)[:limit]


# ---------- sorting new cards ----------

def _scope(chapter_id=None, book_id=None, source=None):
    sql, args = "", []
    if chapter_id:
        sql, args = " AND chapter_id=?", [chapter_id]
    elif book_id:
        sql, args = " AND book_id=?", [book_id]
    if source is not None:
        sql += " AND priority=?"
        args.append(source)
    return sql, args


def known_schedule(card, rnd=random):
    """A mature card's schedule for a card the learner already knows (no review is logged)."""
    days = rnd.randint(*KNOWN_DAYS)
    due = dt.datetime.now() + dt.timedelta(days=days)
    return {"ease": card.get("ease") or 2.5, "interval": float(days), "reps": max(1, card.get("reps") or 0),
            "lapses": card.get("lapses") or 0, "due": due.isoformat(timespec="seconds"),
            "stability": float(days), "difficulty": round(srs.init_difficulty(4), 4)}


def _card(card_id):
    card = db.q1("SELECT * FROM cards WHERE id=?", (card_id,))
    if not card:
        raise HTTPException(404, "Card not found")
    return card


def _set(card_id, values):
    cols = [k for k in values if k in TRIAGE_COLS]
    db.ex(f"UPDATE cards SET {', '.join(c + '=?' for c in cols)} WHERE id=?", (*(values[c] for c in cols), card_id))


@router.get("/api/cards/triage")
def triage_list(chapter_id: int | None = None, book_id: int | None = None, source: int | None = None,
                after: int = 0, limit: int = TRIAGE_BATCH):
    """New cards to sort, oldest first, after card `after`. The page shows only the front; the back is there for
    the occasional spot check. Cards already picked to learn are left out: they've been sorted."""
    scope, args = _scope(chapter_id, book_id, source)
    base = f"FROM cards WHERE due IS NULL AND {ACTIVE} AND priority != ?" + scope
    cards = db.q(f"SELECT id, type, front, back {base} AND id > ? ORDER BY id LIMIT ?",
                 [BOOSTED, *args, after, max(1, min(limit, 500))])
    left = db.q1(f"SELECT COUNT(*) AS n {base}", [BOOSTED, *args])["n"]
    return {"cards": cards, "left": left}


@router.post("/api/cards/triage")
def triage(body: dict):
    """Sort one new card: action "known" (retire as known), "learn" (keep new, move to the front) or "skip"
    (suspend). Returns what the card was, for /api/cards/triage-undo."""
    try:
        card_id, action = int(body["id"]), body["action"]
    except (KeyError, TypeError, ValueError):
        raise HTTPException(400, "Send a card id and an action")
    card = _card(card_id)
    prev = {k: card.get(k) for k in TRIAGE_COLS}
    if action == "known":
        if card["due"] is not None:
            raise HTTPException(400, "That card isn't new any more")
        _set(card_id, known_schedule(card))
    elif action == "learn":
        _set(card_id, {"priority": BOOSTED})
    elif action == "skip":
        _set(card_id, {"suspended": 1})
    else:
        raise HTTPException(400, "Unknown action")
    return {"undo": {"card_id": card_id, "prev": prev}}


@router.post("/api/cards/triage-undo")
def triage_undo(body: dict):
    """Put a sorted card back exactly as it was."""
    try:
        card_id, prev = int(body["card_id"]), dict(body["prev"])
    except (KeyError, TypeError, ValueError):
        raise HTTPException(400, "Nothing to undo")
    restore = {k: prev[k] for k in TRIAGE_COLS if k in prev}
    if not restore:
        raise HTTPException(400, "Nothing to undo")
    _card(card_id)
    _set(card_id, restore)
    return {"card": db.q1("SELECT * FROM cards WHERE id=?", (card_id,))}


@router.put("/api/cards/{card_id}/suspend")
def suspend(card_id: int, body: dict):
    """Suspend a card (it never comes up) or bring it back."""
    _card(card_id)
    _set(card_id, {"suspended": 1 if body.get("suspended") else 0})
    return db.q1("SELECT * FROM cards WHERE id=?", (card_id,))
