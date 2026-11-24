"""Every Claude API call the app makes: generation, grading, lookups, and the study coach."""
import json
import os
import re
import sys

import anthropic

from . import db, usage

# Models that accept server-side refusal fallbacks.
FALLBACK_MODELS = {"claude-opus-5-5", "claude-sonnet-5-5", "claude-fable-5-1"}

EXERCISE_TYPES = ["fill_blank", "multiple_choice", "translate_to_german", "translate_to_native",
                  "conjugation", "word_order", "short_answer"]


class AIError(Exception):
    pass


# Small, frequent jobs that a fast, cheap model does well. They use the "quick model" setting (Haiku by default);
# everything else (writing exercises and cards, marking essays, listening scripts, the coach, reading scanned pages)
# uses the main model.
QUICK_FEATURES = {"lookup", "explain", "grade_answers", "classify_mistakes", "recover_questions", "writing_task",
                  "decl_reading", "verb_reading", "make_plan", "check_page_text", "confirm_mistakes",
                  "generate_cards", "drill_mistakes", "convert_import"}  # check_page (scans) stays main

# Plus (AI through our server) always uses these, whatever the model settings say; the server enforces it too.
PLUS_MAIN, PLUS_QUICK = "claude-sonnet-5-5", "claude-haiku-5-5"


def model_for(feature, s=None):
    if using_plus():
        return PLUS_QUICK if feature in QUICK_FEATURES else PLUS_MAIN
    s = s or db.get_settings()
    if feature in QUICK_FEATURES and s.get("quick_model"):
        return s["quick_model"]
    return s["model"]


S, I, B = {"type": "string"}, {"type": "integer"}, {"type": "boolean"}


def _obj(props):
    return {"type": "object", "properties": props, "required": list(props), "additionalProperties": False}


def _arr(items):
    return {"type": "array", "items": items}


def _enum(values):
    return {"type": "string", "enum": list(values)}


def _client(feature=None):
    """Your own key when one is saved; otherwise Deutsch lernen Plus through our server (same API, our key)."""
    key = os.environ.get("ANTHROPIC_API_KEY", "").strip()
    if key:
        return anthropic.Anthropic(api_key=key)
    from . import account
    t = account.token() if account.plus_active() else None
    if not t:
        raise AIError("AI features need Deutsch lernen Plus or your own Claude API key. Both are under Settings.")
    return anthropic.Anthropic(api_key="plus", base_url=account.AI_BASE_URL, max_retries=1,
                               default_headers={"Authorization": f"Bearer {t}", "x-dl-feature": feature or ""})


def using_plus():
    return not os.environ.get("ANTHROPIC_API_KEY", "").strip()


def _plus_msg(e):
    """The server's own sentence from a Plus error (it answers in Anthropic's error shape)."""
    try:
        return e.body["error"]["message"]
    except Exception:
        return str(getattr(e, "message", e))


def _learner(s):
    return (f"The learner studies German at CEFR level {s['level']}. Their native language is "
            f"{s['native_language']}; write translations, instructions and explanations in {s['native_language']}.")


def _web_search_tool(model):
    if model.startswith("claude-haiku"):
        return {"type": "web_search_20250305", "name": "web_search", "max_uses": 5}
    return {"type": "web_search_20260209", "name": "web_search", "max_uses": 5}


def _parse_json(text, texts):
    for candidate in [text] + texts[::-1]:
        try:
            return json.loads(candidate)
        except (json.JSONDecodeError, TypeError):
            pass
    m = re.search(r"\{.*\}", text, re.S)
    if m:
        try:
            return json.loads(m.group(0))
        except json.JSONDecodeError:
            pass
    raise AIError("Couldn't read the AI's response. Please try again.")


def call(system, content, schema=None, effort=None, web=False, history=None, max_tokens=16000, feature=None):
    # the helper that called us (e.g. generate_exercises): for the cost meter and to pick the model
    feature = feature or sys._getframe(1).f_code.co_name
    if not using_plus():
        usage.check_budget()  # the monthly budget is for the learner's own key; Plus has its own limit
    s = db.get_settings()
    model = model_for(feature, s)
    messages = list(history or []) + [{"role": "user", "content": content}]
    output_config = {"effort": effort or s["effort"]}
    if schema:
        output_config["format"] = {"type": "json_schema", "schema": schema}
    kwargs = {"model": model, "max_tokens": max_tokens, "system": system, "output_config": output_config}
    if web and s.get("web_search") == "1":
        kwargs["tools"] = [_web_search_tool(model)]
    client = _client(feature)
    plus = using_plus()
    try:
        for _ in range(6):
            if model in FALLBACK_MODELS:
                resp = client.beta.messages.create(
                    messages=messages, betas=["server-side-fallback-2026-07-01"],
                    fallbacks="default", **kwargs)
            else:
                resp = client.messages.create(messages=messages, **kwargs)
            try:
                usage.log_claude(feature, resp, provider="plus" if plus else "claude")
            except Exception as e:  # the cost meter must never break a feature
                print("usage log failed:", e)
            if resp.stop_reason != "pause_turn":
                break
            messages = messages + [{"role": "assistant", "content": resp.content}]
    except anthropic.AuthenticationError as e:
        raise AIError(_plus_msg(e) if plus else "The API key was rejected. Check it under Settings.")
    except anthropic.PermissionDeniedError as e:
        if plus:
            from . import account
            account.forget_status()
            raise AIError(_plus_msg(e))
        raise AIError(f"Permission denied by the API: {e.message}")
    except anthropic.NotFoundError:
        raise AIError(f"Model '{model}' wasn't found. Pick another model under Settings.")
    except anthropic.RateLimitError as e:
        raise AIError(_plus_msg(e) if plus else "Rate limited by the API. Wait a minute and try again.")
    except anthropic.BadRequestError as e:
        raise AIError(f"The API rejected the request: {e.message}")
    except anthropic.APIStatusError as e:
        raise AIError(f"API error {e.status_code}: {e.message}")
    except anthropic.APIConnectionError:
        raise AIError("Couldn't reach the Claude API. Check your internet connection.")

    if resp.stop_reason == "refusal":
        raise AIError("Claude declined this request.")
    if resp.stop_reason == "max_tokens":
        raise AIError("The response was too long and got cut off. Try asking for fewer items.")
    texts = [b.text for b in resp.content if b.type == "text"]
    text = "".join(texts).strip()
    return _parse_json(text, texts) if schema else text


def _chapter_block(title, text):
    # Cached so generating exercises and then cards from the same chapter doesn't pay for the text twice.
    return {"type": "text", "text": f"<chapter title=\"{title}\">\n{text}\n</chapter>",
            "cache_control": {"type": "ephemeral"}}


EXERCISE_SCHEMA = _obj({"exercises": _arr(_obj({
    "type": _enum(EXERCISE_TYPES), "topic": S, "instructions": S, "prompt": S,
    "options": _arr(S), "answer": S, "explanation": S}))})
CARD_SCHEMA = _obj({"cards": _arr(_obj({
    "type": _enum(["vocab", "cloze", "verb", "phrase"]), "front": S, "back": S, "extra": S,
    "tags": _arr(S)}))})
EXERCISE_RULES = (
    "- topic: a short grammar or vocabulary label in English, e.g. 'Dativ articles', 'Perfekt with sein', "
    "'food vocabulary'. Reuse the same label for the same topic.\n"
    "- fill_blank: mark each gap with ___ (one gap per exercise).\n"
    "- multiple_choice: 3-4 options; answer is the exact text of the correct option. Other types: options = [].\n"
    "- answer: the expected answer. If several answers are fully correct, separate them with ' | '.\n"
    "- explanation: one or two sentences on why the answer is right.")
CARD_RULES = (
    "Card formats:\n"
    "- vocab: front = German with article and plural for nouns ('der Tisch, -e'), back = meaning; "
    "extra = a short German example sentence with its translation.\n"
    "- verb: front = infinitive, back = meaning + principal parts ('gehen - ging - ist gegangen'); "
    "note irregular present forms in extra.\n"
    "- cloze: front = a German sentence with one gap written as ___ plus a hint in brackets, "
    "back = the missing word(s); extra = the full sentence and its translation.\n"
    "- phrase: front = useful German chunk or expression, back = meaning; extra = when to use it.\n"
    "Tags: short topic labels such as 'Dativ', 'food'.")


def generate_exercises(title, text, count, focus):
    s = db.get_settings()
    schema = EXERCISE_SCHEMA
    system = ("You are an experienced teacher of German as a foreign language who writes practice material "
              "that matches a specific textbook chapter. " + _learner(s))
    task = (
        f"Write {count} NEW practice exercises for this chapter. They must practice the chapter's vocabulary and "
        "grammar at the learner's level, in a mix of types similar to what the book uses. Don't copy the book's "
        "own exercises; write fresh items.\n"
        f"{'Focus especially on: ' + focus if focus else ''}\n"
        "Rules:\n" + EXERCISE_RULES)
    data = call(system, [_chapter_block(title, text), {"type": "text", "text": task}], schema)
    return data["exercises"]


def generate_cards(title, text, count, existing_fronts, focus):
    s = db.get_settings()
    system = "You make excellent spaced-repetition flashcards for learners of German. " + _learner(s)
    existing = "\n".join(existing_fronts[:300]) or "(none)"
    task = (
        f"Make {count} flashcards from the most useful vocabulary, phrases and grammar in this chapter.\n"
        f"{'Focus especially on: ' + focus if focus else ''}\n"
        + CARD_RULES + " Prefer words that are actually taught in the chapter.\n"
        f"Don't duplicate these existing cards:\n{existing}")
    data = call(system, [_chapter_block(title, text), {"type": "text", "text": task}], CARD_SCHEMA)
    return data["cards"]


def convert_import(kind, text, chapter_title):
    """Turn material pasted from another tool (e.g. Gemini Notebook) into flashcards or exercises."""
    s = db.get_settings()
    system = "You convert study material from other tools into this German study app's formats. " + _learner(s)
    rules = CARD_RULES if kind == "cards" else "Exercise rules:\n" + EXERCISE_RULES
    task = (
        f"The learner pasted this material, made by another study tool for the chapter '{chapter_title}'. "
        f"Convert ALL of it into {'flashcards' if kind == 'cards' else 'exercises'} for this app. Keep the content "
        "faithful; only fix clear mistakes and fill in missing pieces (articles, plurals, translations, "
        "explanations). Ignore anything that isn't study content.\n" + rules
        + f"\n\n<material>\n{text}\n</material>")
    data = call(system, task, CARD_SCHEMA if kind == "cards" else EXERCISE_SCHEMA)
    return data["cards" if kind == "cards" else "exercises"]


def recover_questions(page_text, items):
    """For older mistakes saved without their question: find each item on the page and return its full text.
    items: [{id, exercise, wrong, correct}] -> {id: {question, corrected_sentence}}"""
    s = db.get_settings()
    schema = _obj({"items": _arr(_obj({"id": I, "question": S, "corrected_sentence": S}))})
    system = "You help a German learner's study app reconstruct textbook exercises. " + _learner(s)
    task = (
        "Below is the text of a textbook page and some answers a learner got wrong on it, each with a reference "
        "to the exercise item (e.g. '3.2 item 4'). For each one, find the item on the page and return:\n"
        "- question: the exercise instruction as printed, then on a new line the complete sentence of that item with the gap "
        "the learner got wrong written as ___ (fill any other gaps in the sentence correctly).\n"
        "- corrected_sentence: the same sentence with the correct answer filled in.\n"
        "If you can't find an item, build the most likely sentence from the page's content.\n\n"
        f"<page>\n{page_text}\n</page>\n\n<mistakes>\n{json.dumps(items, ensure_ascii=False)}\n</mistakes>")
    return {r["id"]: r for r in call(system, task, schema, effort="low")["items"]}


def drill_mistakes(mistakes, count):
    """New exercises that target the learner's own past mistakes."""
    s = db.get_settings()
    system = ("You are an experienced teacher of German as a foreign language. You write short, focused drills "
              "that fix a learner's recurring mistakes. " + _learner(s))
    task = (
        f"Here are mistakes this learner made: the original task (question), what they wrote, the correct answer "
        f"and the corrected sentence. Write {count} NEW exercises that practice exactly the rules and words behind "
        "them. Don't reuse the original sentences; make fresh ones of the same exercise type and difficulty. "
        "Every exercise must be fully self-contained: a clear instruction plus a complete sentence, never a lone "
        "word or a reference to the textbook. Spread the "
        "exercises over all the mistakes, and use more items for the topics that appear most often.\n"
        "Exercise rules:\n" + EXERCISE_RULES
        + f"\n\n<mistakes>\n{json.dumps(mistakes, ensure_ascii=False, indent=1)}\n</mistakes>")
    return call(system, task, EXERCISE_SCHEMA)["exercises"]


EPISODE_STYLES = {
    "dialogue": "a natural everyday dialogue between two people that uses the chapter's situations and words",
    "podcast": "a friendly two-host learner podcast: the hosts chat in German about the chapter's topic and "
               "naturally explain or rephrase a few tricky words in simple German",
    "story": "a short story told by one narrator, using the chapter's vocabulary and grammar",
}


def write_episode(title, text, minutes, style, focus):
    s = db.get_settings()
    speakers = 1 if style == "story" else 2
    schema = _obj({
        "title": S, "summary": S,
        "speakers": _arr(_obj({"name": S, "description": S})),
        "turns": _arr(_obj({"speaker": S, "text": S, "translation": S, "style": S})),
        "vocabulary": _arr(_obj({"german": S, "meaning": S})),
        "questions": _arr(_obj({"question": S, "answer": S})),
    })
    system = ("You write German listening practice that will be turned into audio. You write for the ear: "
              "natural spoken German, clear sentences, no stage directions in the text. " + _learner(s))
    task = (
        f"Write {EPISODE_STYLES.get(style, EPISODE_STYLES['dialogue'])}.\n"
        f"Length: about {minutes} minutes spoken, so roughly {minutes * 110} words in total.\n"
        f"{'Focus especially on: ' + focus if focus else ''}\n"
        f"- Exactly {speakers} speaker(s), with simple German first names. Each turn's speaker must be one of them.\n"
        "- Language level must match the learner's level; recycle the chapter's vocabulary and grammar often.\n"
        "- turns: one or a few sentences each. translation: the turn in the learner's language. style: a short "
        "delivery hint in English for the voice actor, e.g. 'cheerful', 'surprised', 'slow and clear'.\n"
        "- title: a short German title. summary: one sentence in the learner's language.\n"
        "- vocabulary: 8-12 useful words or phrases from the episode with meanings.\n"
        "- questions: 4 comprehension questions in German with short answers.")
    return call(system, [_chapter_block(title, text), {"type": "text", "text": task}], schema)


def grade_answers(items):
    """items: [{id, type, prompt, options, expected, user}] -> {id: {correct, feedback}}"""
    s = db.get_settings()
    schema = _obj({"results": _arr(_obj({"id": I, "correct": B, "feedback": S}))})
    system = "You grade German exercises fairly and explain mistakes clearly and briefly. " + _learner(s)
    task = (
        "Grade each learner answer. Accept any answer that is genuinely correct German for the task, even if it "
        "differs from the expected answer. Ignore capitalization and punctuation unless that is what the exercise "
        "tests. feedback: one or two sentences. If wrong, say what the error is and why; if right, confirm "
        "briefly or add a useful nuance.\n\n" + json.dumps(items, ensure_ascii=False))
    data = call(system, task, schema, effort="low")
    return {r["id"]: r for r in data["results"]}


MARKING_RULES = (
    "Marking rules:\n"
    "- Judge the German, not the typing. A missing or extra full stop or question mark at the end, extra spaces, "
    "a capital at the start of a gap word, and writing the whole sentence instead of just the gap word never make "
    "an answer wrong, and aren't worth mentioning.\n"
    "- Accept any correct German that does what the task asks, even if it differs from the textbook's likely "
    "answer (another word order, a synonym, du instead of Sie when the task doesn't say).\n"
    "- Real errors: wrong ending, case or gender; wrong verb form; wrong word order; a misspelling that breaks the "
    "word; a missing umlaut (but ae/oe/ue/ss typed for ä/ö/ü/ß is fine); a noun written in lower case. An obvious "
    "typo of an otherwise right answer is 'partly'.\n"
    "- When the task asks for several forms or parts and the answer gives only some, mark what is there and say "
    "what's missing ('partly'), unless a note from the student explains it.\n")


def check_page_text(page, refs):
    """Mark a page from its text, with the student's typed answers placed in it (see pagecheck.py).
    refs: the answer refs to mark (the others were marked before). Pen marks are never answers (they're for
    circling and brackets), so no picture of the page is sent."""
    s = db.get_settings()
    schema = _obj({
        "summary": S,
        "items": _arr(_obj({
            "refs": S, "exercise": S, "question": S, "student_answer": S,
            "verdict": _enum(["correct", "partly", "incorrect", "unclear"]),
            "correction": S, "corrected_sentence": S, "explanation": S, "topic": S}))})
    system = ("You are a German teacher marking a student's textbook page. Be fair and encouraging, strict about "
              "German grammar, relaxed about typing details. " + _learner(s))
    task = (
        "Below is the page as text, line by line (L1, L2, ...). The student's typed answers are inserted where they "
        "typed them, as ⟦A3: text⟧. The answer text is exact; don't question how it reads.\n"
        "Positions are approximate: an answer can sit next to, after or below its item, and the student may number "
        "answers themselves ('3. ...'). Match each answer to the item it answers using the numbering, the content "
        "and the position. One answer may be split over several boxes on consecutive lines: treat those as one "
        "answer and list it once. Some boxes are notes, not answers (e.g. 'double-check 5.3'): don't mark them, "
        "but respect what they say about how the student answered.\n"
        f"Mark only these typed answers: {', '.join(refs)}. Other ⟦A..⟧ answers were marked before; use them as "
          "context only.\n\n" + MARKING_RULES + "\n"
        "For each answer: refs: its ref(s), e.g. 'A3' or 'A3+A4'. exercise: the item, e.g. '4.2 #7'. "
        "student_answer: what the student wrote. verdict. topic: a short English grammar/vocab label.\n"
        "List EVERY answer you were asked to mark, correct ones included (only notes are left out). For a correct "
        "answer, leave correction, question, corrected_sentence and explanation empty "
        "(\"\"). For any other verdict, also fill in:\n"
        "- correction: the correct answer for the gap or task.\n"
        "- explanation: one or two short sentences on what's wrong and why, in the learner's language.\n"
        "- question: the full task so it can be understood on its own later: the exercise instruction, then on a "
        "new line the item's complete sentence with the student's part written as ___.\n"
        "- corrected_sentence: that sentence with the correct answer filled in.\n"
        "summary: two or three sentences on these answers and what to review.\n\n<page>\n" + page + "\n</page>")
    result = call(system, task, schema, effort="medium")
    got = {r.strip() for i in result["items"] for r in (i.get("refs") or "").split("+")}
    if len(refs) >= 4 and len(got & set(refs)) < len(refs) / 2:
        # It left most answers out (it happens now and then): ask once more, saying so.
        retry = task + ("\n\nIMPORTANT: your last reply listed only some answers. List every answer from "
                        f"{', '.join(refs)}, including the correct ones.")
        result = call(system, retry, schema, effort="medium")
    result["items"] = confirm_mistakes(result["items"])
    return result


def confirm_mistakes(items):
    """A second, careful look at each answer marked wrong, one at a time. Marking a whole page in one go sometimes
    flags a right answer (e.g. a dative recipient taken for a direct object); a false mistake costs the learner a
    rescan and pollutes the Mistake Book, so it's worth this small extra call. Answers it clears become correct."""
    flagged = [i for i in items if i["verdict"] in ("incorrect", "partly")]
    if not flagged:
        return items
    s = db.get_settings()
    schema = _obj({"results": _arr(_obj({"n": I, "student_is_right": B}))})
    cases = [{"n": n, "task": i["question"], "student_answer": i["student_answer"], "proposed_correction": i["correction"]}
             for n, i in enumerate(flagged)]
    task = (
        "A first marker flagged these answers on a German exercise page as wrong. Check each one yourself, "
        "independently, without trusting the proposed correction. Work out the sentence: the verb, the subject, any "
        "direct and indirect (dative) objects, prepositions, and the case, gender and number each phrase needs. "
        "Then decide: is the student's answer acceptable German for this task? Ignore final punctuation, spacing "
        "and capitals at the start of a gap word. A real typo or a wrong ending is not acceptable.\n\n"
        + json.dumps(cases, ensure_ascii=False))
    data = call("You are a careful German grammar checker. " + _learner(s), task, schema, effort="high")
    cleared = {r["n"] for r in data["results"] if r["student_is_right"]}
    for n, i in enumerate(flagged):
        if n in cleared:
            i.update(verdict="correct", correction="", explanation="", question="", corrected_sentence="")
    return items


def check_page(image_b64, page_text):
    """The old way, for pages without a text layer (scans): mark everything from the picture."""
    s = db.get_settings()
    schema = _obj({
        "summary": S,
        "items": _arr(_obj({
            "exercise": S, "question": S, "student_answer": S,
            "verdict": _enum(["correct", "partly", "incorrect", "unclear"]),
            "correction": S, "corrected_sentence": S, "explanation": S, "topic": S}))})
    system = ("You are a German teacher marking a student's textbook page. The student wrote answers on the page "
              "by typing (blue text boxes) and by hand with a pen. " + _learner(s))
    task = (
        "Look at the page image. Find every answer the student wrote and mark it. Ignore exercises the student "
        "hasn't attempted. For each answer give: which exercise/item it belongs to (e.g. '3b'), what the student "
        "wrote, a verdict, the corrected answer, a short explanation, and a short English grammar/vocab topic "
        "label. If handwriting is unreadable, use verdict 'unclear'.\n" + MARKING_RULES +
        "question: the full task so it can be understood on its own later: the exercise instruction as printed "
        "(e.g. 'Ergänzen Sie die Possessivartikel.'), then on a new line the complete sentence of this item, with the "
        "gap the student filled written as ___ (keep other gaps' printed text or fill them correctly).\n"
        "corrected_sentence: that same sentence with the correct answer filled in.\n"
        "summary: two or three sentences on overall "
        "performance and what to review.\n\nThe page's printed text, to help you read it:\n" + page_text[:20000])
    content = [{"type": "image", "source": {"type": "base64", "media_type": "image/jpeg", "data": image_b64}},
               {"type": "text", "text": task}]
    return call(system, content, schema)


def lookup(word, sentence):
    s = db.get_settings()
    schema = _obj({
        "lemma": S, "part_of_speech": S, "article": S, "plural": S, "meaning": S, "forms": S,
        "meaning_in_context": S, "example": S, "example_translation": S, "note": S})
    system = "You are a precise German-learner's dictionary. " + _learner(s)
    task = (f"Word or phrase: {word}\nSentence it appears in: {sentence or '(none)'}\n\n"
            "Give the dictionary form (lemma). article: der/die/das for nouns, otherwise ''. plural: for nouns, "
            "otherwise ''. forms: key forms (verb principal parts, comparative, etc.) or ''. meaning_in_context: what "
            "it means in this sentence, including the grammar of the form used (e.g. 'dative plural'). note: any "
            "trap or tip for learners, or ''.")
    return call(system, task, schema, effort="low")


def explain(text, context):
    s = db.get_settings()
    system = ("You are a patient German tutor. Explain clearly and concisely using short Markdown "
              "(bold, bullet lists). " + _learner(s))
    task = (f"Explain this passage from my textbook: translate it, then explain the important grammar and any "
            f"tricky words.\n\nPassage:\n{text}\n\nSurrounding page text for context:\n{context[:6000]}")
    return call(system, task, effort="low")


def decl_reading(brief, topic):
    """A short gap-fill text for one stage of the Declensions course."""
    s = db.get_settings()
    system = "You write short German practice texts for a learner who is drilling declension endings. " + _learner(s)
    task = (
        f"Write a new German text of 90-130 words for this stage of a declension course: {brief['focus']}\n"
        + (f"Topic the learner asked for: {topic}\n" if topic else "Pick an everyday topic.\n")
        + "Use vocabulary at or below the learner's level. Turn 10-14 words or endings that practice this stage into gaps, "
        "written exactly like this: {answer|hint}. For a whole word the hint is its meaning in "
        f"{s['native_language']} (one or two words), e.g. in English 'Ich sehe {{den|the}} Mann.' For an ending, attach the gap to the stem and leave the hint empty, e.g. "
        "'ein klein{es|} Kind'. Each gap must have exactly one correct answer given the rest of the sentence, so make "
        "the gender and case clear from context, and avoid gaps after prepositions that would normally contract "
        "(im, zum, beim). Do not use braces for anything else. This example shows the style and the kind of gaps wanted:\n\n"
        + brief["example"] + "\n\ntitle: a short German title. text: the text with its gaps.")
    return call(system, task, _obj({"title": S, "text": S}), effort="low")


def verb_reading(brief, topic):
    """A short gap-fill text for one stage of the Verbs course: the gaps are verb forms, the hint is the infinitive."""
    s = db.get_settings()
    system = "You write short German practice texts for a learner who is drilling verb forms. " + _learner(s)
    task = (
        f"Write a new German text of 80-120 words for this stage of a verb course: {brief['focus']}\n"
        + (f"Topic the learner asked for: {topic}\n" if topic else "Pick an everyday topic.\n")
        + "Use vocabulary at or below the learner's level. Turn 8-12 finite verb forms (or parts of compound forms) that "
        "practice this stage into gaps, written exactly like this: {answer|infinitive}, e.g. 'Gestern {sind|sein} wir "
        "nach Hamburg {gefahren|fahren}.' The hint is always the infinitive. Each gap must have exactly one correct answer "
        "given the rest of the sentence, so make the person and tense clear from context. Do not use braces for anything "
        "else. This example shows the style and the kind of gaps wanted:\n\n"
        + brief["example"] + "\n\ntitle: a short German title. text: the text with its gaps.")
    return call(system, task, _obj({"title": S, "text": S}), effort="low")


def classify_mistakes(rows, nouns, strong_verbs=()):
    """Which declension and verb skills (keys of the app's rule engines) each mistake is about."""
    system = "You are a precise German grammar analyst. You map learners' mistakes onto a fixed list of grammar skills."
    task = (
        "For each mistake below, list the grammar skills it shows the learner hasn't mastered, as skill keys. "
        "Use [] when the mistake isn't about declension or verb forms (word order, spelling, vocabulary meaning...). "
        "At most 4 keys per mistake; pick the exact form the learner got wrong, judged from the question and the "
        "correct answer.\n\nKey formats (case: nom, akk, dat, gen; gender: m, f, n, pl):\n"
        "- def:CASE:GENDER  der/die/das article\n- dies:CASE:GENDER  dieser, jeder, welcher, mancher, alle\n"
        "- ein:CASE:GENDER  ein, kein\n- poss:CASE:GENDER  mein, dein, sein, ihr, unser, euer, Ihr (gender = the thing owned)\n"
        "- adjw:CASE:GENDER adjective ending after a der-word; adjm:CASE:GENDER after an ein-word; adjs:CASE:GENDER with no article\n"
        "- pers:akk:P or pers:dat:P personal pronoun, P one of ich du er sie es wir ihr pl Sie (pl = sie meaning they)\n"
        "- refl:akk:P or refl:dat:P reflexive pronoun, P one of ich du 3 wir ihr (3 = every sich form)\n"
        "- rel:CASE:GENDER relative pronoun\n- wer:CASE  wer, wen, wem, wessen\n"
        "- noun:dat:pl (dative plural -n), noun:gen:m, noun:gen:n (genitive -s/-es), noun:akk:weak, noun:dat:weak, noun:gen:weak (weak nouns like Student)\n"
        "- trig:p:PREP choosing the case after a fixed-case preposition: durch für gegen ohne um aus außer bei mit nach seit von zu "
        "gegenüber wegen trotz während statt innerhalb außerhalb\n"
        "- trig:v:VERB the case a verb takes: helfen danken gehören gefallen antworten glauben folgen gratulieren vertrauen zuhören "
        "schmecken passen sehen kaufen brauchen kennen besuchen haben\n"
        "- trig:w:PREP:wo or trig:w:PREP:wohin two-way prepositions: an auf hinter in neben über unter vor zwischen\n"
        "- gender:NOUN or plural:NOUN only for these nouns: " + ", ".join(nouns) + "\n"
        "Verb forms:\n"
        "- vb:praes:reg, vb:praes:stem (vowel change like fährt, gibt), vb:praes:irr (sein, haben, werden, wissen, tun), "
        "vb:praes:sep (separable prefix at the end)\n"
        "- vb:modal:praes, vb:modal:praet, vb:modal:sent (modal verb + infinitive at the end)\n"
        "- vb:perf:aux (haben or sein in Perfekt/Plusquamperfekt), vb:pp:weak, vb:pp:strong, vb:pp:noge (no ge-: -ieren, be-, ver-...), "
        "vb:pp:sep (ge- after a separable prefix)\n"
        "- vb:praet:weak, vb:praet:strong, vb:praet:mixed (brachte, dachte), vb:praet:irr (war, hatte, wurde)\n"
        "- vb:fut1, vb:plusq, vb:fut2, vb:konj2:wuerde (würde + infinitive), vb:konj2:irr (wäre, hätte, könnte...)\n"
        "- vp:VERB principal parts (Präteritum and Partizip II) only for these verbs: " + ", ".join(strong_verbs) + "\n\n"
        "Examples: wrong 'mit seine Schwester', correct 'mit seiner Schwester' -> [\"poss:dat:f\", \"trig:p:mit\"]. "
        "Wrong 'ich habe gegangen', correct 'ich bin gegangen' -> [\"vb:perf:aux\"].\n\n"
        f"<mistakes>\n{json.dumps(rows, ensure_ascii=False, indent=1)}\n</mistakes>")
    schema = _obj({"items": _arr(_obj({"id": I, "skills": _arr(S)}))})
    return {r["id"]: r["skills"] for r in call(system, task, schema, effort="low")["items"]}


WRITING_CRITERIA = ["Task completion", "Coherence", "Vocabulary", "Grammar"]


def grade_writing(task, text, level, words):
    """Marks a piece of writing the way the Goethe-Zertifikat writing paper does."""
    s = db.get_settings()
    system = ("You are an experienced, fair examiner for the Goethe-Zertifikat writing paper and a supportive German "
              "teacher. " + _learner(s))
    brief = (f"Title: {task.get('title') or 'Free writing'}\nType: {task.get('kind') or 'any'}\n"
             f"Task: {task.get('task') or 'The learner chose their own topic.'}\n"
             + ("Points to cover:\n" + "\n".join(f"- {p}" for p in task["points"]) + "\n" if task.get("points") else "")
             + (f"Target length: about {task['words']} words\n" if task.get("words") else ""))
    task_text = (
        f"Mark this text as a {level} exam answer. It has {words} words.\n\n<task>\n{brief}</task>\n\n"
        f"<text>\n{text}\n</text>\n\n"
        "criteria: exactly these four, in this order, each scored 0-5 for the target level with one or two sentences "
        f"of comment in {s['native_language']}: " + ", ".join(WRITING_CRITERIA) + ". Task completion covers every point "
        "of the task, the right register (du/Sie, greeting and closing) and length.\n"
        "overall: 0-100. passes: whether this would pass the writing paper at this level (roughly 60 or more).\n"
        "verdict: one encouraging sentence on how it went.\n"
        "corrections: every real error, at most 20, most important first. original = the exact text copied character "
        "for character from the learner's text (a few words, enough to be unique); corrected = the fixed version of "
        "that same span; explanation = one short sentence in the learner's language; topic = a short grammar label like "
        "'Dativ articles' or 'verb position'; category = grammar, vocabulary, spelling, word_order or style. Don't "
        "list style suggestions unless they matter at this level.\n"
        "improved: the whole text corrected and lightly improved, keeping the learner's ideas and level.\n"
        "tips: two or three concrete things to do better next time.")
    crit = _obj({"name": _enum(WRITING_CRITERIA), "score": I, "comment": S})
    corr = _obj({"original": S, "corrected": S, "explanation": S, "topic": S,
                 "category": _enum(["grammar", "vocabulary", "spelling", "word_order", "style"])})
    schema = _obj({"overall": I, "passes": B, "verdict": S, "criteria": _arr(crit), "corrections": _arr(corr),
                   "improved": S, "tips": _arr(S)})
    return call(system, task_text, schema, effort="medium")


def writing_task(level, topic):
    """A new exam-style writing task."""
    s = db.get_settings()
    system = "You write exam-style German writing tasks in the format of the Goethe-Zertifikat. " + _learner(s)
    task = (f"Write one new writing task for level {level}" + (f" about: {topic}" if topic else "") + ". "
            "Choose a format that fits the level (A1: short informal email or short formal message; A2: text message (SMS), "
            "informal email, short formal message; B1: informal email, forum post, short formal message; B2: forum post, "
            "formal letter; C1: argumentative essay, opinion piece, formal letter). The task and points are in German, "
            "addressing the learner with Sie. kind is the format in English. words is the target length "
            "(A1 about 30, A2 20-40, B1 40-80, B2 100-150, C1 200-250); minutes is the exam time for it. "
            "At A1 and A2 keep the task and points very short and simple, like the Goethe A1/A2 papers.")
    schema = _obj({"title": S, "kind": S, "task": S, "points": _arr(S), "words": I, "minutes": I})
    return call(system, task, schema, effort="low")


# ---------- Study coach ----------

PLAN_KINDS = ["reader", "practice", "flashcards", "mistakes", "declensions", "verbs", "video", "listening", "speaking", "writing", "other"]

COACH_SYSTEM = (
    "You are the learner's personal German study coach. You see their data from their study app: a PDF reader "
    "where they read and do textbook exercises, AI-generated practice sets, and flashcards with spaced repetition. "
    "You plan their study by combining that app with outside resources (videos, podcasts, speaking and writing "
    "practice). Be concrete and measurable, encouraging but honest. Base decisions on the data: work through the "
    "current chapter in order, target weak topics, keep the flashcard backlog under control, and balance input "
    "(reading, listening) with output (speaking, writing). Never invent URLs. Only give a URL if it is in the "
    "learner's resource list or you found it with web search in this conversation.")


def make_plan(context, minutes, note):
    s = db.get_settings()
    block = _obj({
        "kind": _enum(PLAN_KINDS), "title": S, "instructions": S, "why": S, "minutes": I,
        "target_pages": I, "target_questions": I, "target_cards": I, "target_steps": I, "target_writings": I, "stage": S,
        "book_id": I, "chapter_id": I, "start_page": I, "media_id": I, "url": S, "search_query": S})
    schema = _obj({"summary": S, "blocks": _arr(block), "learner_profile": S})
    web = s.get("web_search") == "1"
    task = (
        f"Make today's study plan. Time available: about {minutes} minutes.\n"
        f"{'Note from the learner: ' + note if note else ''}\n\n"
        "Rules for blocks:\n"
        "- 3-6 blocks in order; minutes must add up to roughly the time available.\n"
        "- reader: reading and doing exercises in the textbook inside the app. Set book_id, chapter_id, start_page "
        "and give target_pages and target_questions (questions answered on the page and checked).\n"
        "- practice: AI practice set for a chapter. Set book_id/chapter_id and target_questions.\n"
        "- flashcards: review in the app; set target_cards (cover due cards first).\n"
        "- mistakes: when the mistake_book shows a topic the learner keeps getting wrong, a short block where they "
        "open the Mistakes page and drill that topic. Name the topic in the title; set target_questions.\n"
        "- writing: the app's Writing desk. Put the exact task in instructions (in German, the way an exam task is "
        "written: situation, 3-4 points to cover, target number of words for the learner's level). Claude marks it "
        "like the Goethe writing paper and its corrections go to the Mistake Book. writing_desk shows recent scores. "
        "Set target_writings to 1 (the block is done once a text is handed in).\n"
        "- declensions: the Declensions page. It has a guided course (declension_course: planets unlocked in order, "
        "each with a briefing, charts, a drill, a reading, flashcards and a checkpoint) and free rule-based drills. "
        "Declensions need daily repetition until they are automatic, so include a block of 10-20 minutes most days: "
        "tell the learner which steps of the current planet to do (or to take its checkpoint), and once the course is "
        "finished, to drill the weakest areas in declension_trainer. For course work set stage to the course's "
        "current_stage_id and target_steps to the number of steps to finish (a step takes about 5 minutes); for free "
        "drills set target_questions at about 3 per minute. Only that page's work counts toward the block.\n"
        "- verbs: the Verbs page. Same shape: a guided course (verb_course: one tense per stop, from Präsens to Futur II, "
        "then a final mixed stop) and free drills (verb_trainer: conjugation, haben or sein, Partizip II, principal parts, "
        "sentences). Alternate it with declensions, or give both a short block, depending on which is weaker. Say which "
        "steps of the current stop to do. Same targets: stage + target_steps for course work, target_questions for drills.\n"
        "- listening with the app's own audio: if listening_library has an episode that fits (same chapter, few "
        "listens), make a listening block with its media_id and tell the learner how to use it (listen without "
        "the transcript first, then with it, then shadow). If a chapter has no episode yet, you may tell them to "
        "make one on the Listening page (choose dialogue, podcast or story).\n"
        "- video / listening / speaking / other: outside activities. Give clear instructions on what to do "
        "and how to do it actively (e.g. shadow 5 sentences, write down 8 new words, record yourself).\n"
        + ("- For video/listening, search the web for one specific real video or episode that matches the topic and "
           "the learner's level, and put its URL in url.\n" if web else
           "- For video/listening, use a resource from the learner's list in url if one fits; otherwise url = ''.\n")
        + "- If url is empty, put a good search query in search_query (in German where useful); else search_query = ''.\n"
        "- Unused numeric fields = 0, unused strings = ''.\n"
        "- why: one sentence linking the block to the learner's data.\n"
        "- skipped_blocks_by_kind counts how often each kind of block was skipped or left undone in the last 7 plans. "
        "When a kind has 3 or more (skipped + undone), don't plan it the same way again: make it smaller or change "
        "its approach (e.g. a 40-word message instead of an 80-word letter, 5 minutes instead of 15), and say so in why.\n"
        "summary: two or three sentences on the focus of today.\n"
        "learner_profile: your updated running notes about this learner (strengths, weaknesses, habits, what to "
        "focus on next). Keep what is still true from the old notes. Max 150 words.\n\n"
        f"Learner data:\n{json.dumps(context, ensure_ascii=False, indent=1)}")
    return call(COACH_SYSTEM + " " + _learner(s), task, schema, effort="medium", web=True)


def coach_reply(context, history, message):
    s = db.get_settings()
    system = (COACH_SYSTEM + " " + _learner(s) + " Reply conversationally in short Markdown. The learner can "
              "generate a structured daily plan with the 'Plan my day' button on the Today page; suggest it when "
              f"useful.\n\nCurrent learner data:\n{json.dumps(context, ensure_ascii=False)}")
    return call(system, message, history=history, effort="medium", web=True)
