"""Quick add (Ctrl/Cmd+K): a card filled in from the offline dictionary, and the duplicate check."""
import pytest

from app import dictionary, quickadd

needs_dict = pytest.mark.skipif(not dictionary.available(), reason="no offline dictionary")


@pytest.mark.parametrize("word, plural, note", [
    ("Tisch", "Tische", "-e"), ("Mann", "Männer", "¨-er"), ("Mutter", "Mütter", "¨-"), ("Lehrer", "Lehrer", "-"),
    ("Auto", "Autos", "-s"), ("Museum", "Museen", "Museen"), ("Bär", "Bären", "-en"), ("Tisch", "", ""),
])
def test_plural_note(word, plural, note):
    assert quickadd.plural_note(word, plural) == note


@pytest.mark.parametrize("front, key", [
    ("der Tisch, -e", "tisch"), ("Tisch", "tisch"), ("DIE Frau, -en", "frau"), ("fahren (fährt, fuhr)", "fahren"),
    ("die Leute (pl.)", "leute"), ("sich freuen", "freuen"), ("Guten Morgen!", "guten morgen"), ("", ""),
])
def test_front_key(front, key):
    assert quickadd.front_key(front) == key


@needs_dict
def test_quickfill_noun_from_an_inflected_form(client):
    r = client.get("/api/cards/quickfill", params={"text": "Tische"}).json()
    assert r["fill"]["front"] == "der Tisch, -e"
    assert r["fill"]["type"] == "vocab"
    assert "table" in r["fill"]["back"]
    assert r["source"] == {"kind": "dictionary", "word": "Tisch", "pos": "noun", "form": "Tische", "compound": False}


@needs_dict
def test_quickfill_noun_phrase_umlaut_plural_and_plural_only():
    assert quickadd.quickfill("der Mann")["fill"]["front"] == "der Mann, ¨-er"
    assert quickadd.quickfill("  Häuser, ")["fill"]["front"] == "das Haus, ¨-er"
    assert quickadd.quickfill("Leute")["fill"]["front"] == "die Leute (pl.)"


@needs_dict
def test_quickfill_verb_has_principal_parts():
    f = quickadd.quickfill("ging")["fill"]
    assert (f["front"], f["type"]) == ("gehen", "verb")
    assert f["extra"] == "er geht, ging, ist gegangen"
    assert "go" in f["back"]
    r = quickadd.quickfill("sich freuen")
    assert (r["fill"]["front"], r["fill"]["type"]) == ("sich freuen", "verb")


@needs_dict
def test_quickfill_leaves_sentences_and_unknown_words_alone(client):
    for text in ("Ich gehe heute nach Hause.", "Xyzqwv", "", "der"):
        r = client.get("/api/cards/quickfill", params={"text": text}).json()
        assert r["fill"] is None and r["source"] is None, text


def test_duplicates_match_the_word_not_the_spelling_of_the_front(client):
    made = client.post("/api/cards", json={"front": "der Quicktisch, -e", "back": "table", "type": "vocab",
                                           "tags": ["dictionary", "noun"]}).json()
    other = client.post("/api/cards", json={"front": "der Quicktischler, -", "back": "carpenter"}).json()
    umlaut = client.post("/api/cards", json={"front": "Ährequick", "back": "ear of grain"}).json()
    try:
        assert made["priority"] == 0 and not made["chapter_id"]  # quick-add cards are the learner's own
        for front in ("Quicktisch", "der Quicktisch", "die Quicktisch, -en", " quicktisch "):
            dups = client.get("/api/cards/duplicates", params={"front": front}).json()["duplicates"]
            assert [d["id"] for d in dups] == [made["id"]], front
        dups = client.get("/api/cards/duplicates", params={"front": "die ährequick, -n"}).json()["duplicates"]
        assert [d["id"] for d in dups] == [umlaut["id"]]
        assert client.get("/api/cards/duplicates", params={"front": "Quickstuhl"}).json() == {"duplicates": []}
        assert client.get("/api/cards/duplicates", params={"front": ""}).json() == {"duplicates": []}
    finally:
        for c in (made, other, umlaut):
            client.delete(f"/api/cards/{c['id']}")


@needs_dict
def test_quickfill_warns_about_a_card_that_exists(client):
    made = client.post("/api/cards", json={"front": "Tisch", "back": "table"}).json()
    try:
        r = client.get("/api/cards/quickfill", params={"text": "Tische"}).json()
        assert made["id"] in [d["id"] for d in r["duplicates"]]
        r = client.get("/api/cards/quickfill", params={"text": "Stuhl"}).json()
        assert made["id"] not in [d["id"] for d in r["duplicates"]]
    finally:
        client.delete(f"/api/cards/{made['id']}")
