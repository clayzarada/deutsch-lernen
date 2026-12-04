"""Quick add: a flashcard from anywhere in the app (Ctrl/Cmd+K or "New card" in the sidebar, static/js/quickadd.js).

quickfill("Tische") reads the offline dictionary and suggests a whole card: "der Tisch, -e" with its meaning on the
back, the way a learner writes nouns on paper. Verbs get their principal parts in the extra field. Only a single
word or a short noun phrase ("der Tisch", "sich freuen") is looked up; longer text is left for the learner (or the
AI fill button, which the front end offers only when AI is on).

duplicates("der Tisch, -e") finds cards for the same word, however their front is written ("Tisch", "der Tisch",
"Tisch, -e"), so the learner can open the old card instead of making a second one.
"""
import re

from fastapi import APIRouter

from . import db, dictionary

router = APIRouter()

ARTICLES = {"der", "die", "das"}
_UMLAUT = str.maketrans("äöüÄÖÜ", "aouAOU")


def plural_note(word, plural):
    """How a dictionary writes a plural after the singular: Tisch/Tische "-e", Mann/Männer "¨-er",
    Lehrer/Lehrer "-", Mutter/Mütter "¨-", Museum/Museen "Museen" (spelled out when it isn't an ending)."""
    if not plural:
        return ""
    if plural == word:
        return "-"
    if plural.startswith(word):
        return "-" + plural[len(word):]
    plain = plural.translate(_UMLAUT)
    if plain != plural and plain.startswith(word):
        return "¨-" + plain[len(word):]
    return plural


def front_key(front):
    """The word a card is about, for spotting duplicates: "der Tisch, -e" -> "tisch",
    "fahren (fährt, fuhr)" -> "fahren", "Die Leute (pl.)" -> "leute", "sich freuen" -> "freuen"."""
    f = re.sub(r"\([^)]*\)", " ", (front or "")).split(",")[0].split(";")[0]
    f = re.sub(r"^\s*(der|die|das|sich)\s+", "", f, flags=re.I)
    return re.sub(r"\s+", " ", f).strip(" .!?:").lower()


def duplicates(front, limit=5):
    """Cards about the same word as this front, newest first."""
    key = front_key(front)
    if not key:
        return []
    # Narrows the scan in SQL; front_key() decides. Without the first letter, because LIKE ignores case only for
    # A-Z (Ähre / ähre).
    word = key.split(" ")[-1]
    part = word[1:] if len(word) > 2 else word
    rows = db.q("SELECT id, front, back, type FROM cards WHERE front LIKE ? ORDER BY id DESC", (f"%{part}%",))
    return [r for r in rows if front_key(r["front"]) == key][:limit]


def card_from_entry(e, reflexive=False):
    """A suggested card for one dictionary entry."""
    word, pos = e["word"], e["pos"]
    back = e.get("short") or "; ".join(e["meanings"][:2])
    if pos == "noun":
        if e["gender"] == "pl":
            front = f"die {word} (pl.)"
        else:
            note = plural_note(word, e["plural"])
            front = f"{e['article']} {word}".strip() + (f", {note}" if note else "")
        return {"type": "vocab", "front": front, "back": back, "extra": ""}
    if pos == "verb":
        return {"type": "verb", "front": ("sich " if reflexive else "") + word, "back": back,
                "extra": e.get("forms_text", "")}
    return {"type": "vocab", "front": word, "back": back, "extra": e.get("forms_text", "")}


def _word_to_look_up(text):
    """The word in a selection worth a dictionary look-up, or None: "Tische", "der Tisch", "sich freuen"."""
    words = re.sub(r"\s+", " ", (text or "").strip(" \t\r\n.,;:!?\"'„“”«»()")).split(" ")
    if len(words) == 1:
        return words[0], False
    if len(words) == 2 and words[0].lower() in ARTICLES | {"ein", "eine"}:
        return words[1], False
    if len(words) == 2 and words[0].lower() == "sich":
        return words[1], True
    return None, False


def quickfill(text):
    """{"fill": a suggested card or None, "source": what the suggestion came from, "duplicates": cards already made}."""
    text = (text or "").strip()[:80]
    word, reflexive = _word_to_look_up(text)
    fill, source = None, None
    if word and re.fullmatch(r"[A-Za-zÄÖÜäöüß\-]+", dictionary._clean(word)):
        entries = [e for e in dictionary.lookup(word, 4) if e["pos"] not in ("article", "det", "pron")]
        if reflexive:
            entries = [e for e in entries if e["pos"] == "verb"] or entries
        if entries:
            e = entries[0]
            fill = card_from_entry(e, reflexive)
            source = {"kind": "dictionary", "word": e["word"], "pos": e["pos"], "form": e.get("form") or "",
                      "compound": bool(e.get("compound"))}
    front = fill["front"] if fill else text
    return {"fill": fill, "source": source, "available": dictionary.available(),
            "duplicates": duplicates(front) if front else []}


@router.get("/api/cards/quickfill")
def quickfill_route(text: str = ""):
    return quickfill(text)


@router.get("/api/cards/duplicates")
def duplicates_route(front: str = ""):
    return {"duplicates": duplicates(front)}
