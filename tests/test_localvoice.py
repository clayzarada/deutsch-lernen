"""The computer's own German voice on the server (macOS `say`, Windows System.Speech): the fallback for "Hear it"."""
import os
import subprocess
import sys
import types
import wave
from io import BytesIO
from pathlib import Path

import pytest

from app import localvoice as lv

SAY_LIST = """Alex                en_US    # Most people recognize me by my voice.
Anna                de_DE    # Hallo, ich heiße Anna und ich bin eine deutsche Stimme.
Anna (Premium)      de_DE    # Hallo, ich heiße Anna.
Eddy (German (Germany)) de_DE    # Hallo! Ich heiße Eddy.
Markus (Enhanced)   de_DE    # Hallo, ich heiße Markus.
Petra (Erweitert)   de_DE    # Hallo, ich heiße Petra.
Amélie              fr_CA    # Bonjour, je m'appelle Amélie.
"""


def _wav_bytes(seconds=0.2):
    out = BytesIO()
    with wave.open(out, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(22050)
        w.writeframes(b"\x00\x01" * int(22050 * seconds))
    return out.getvalue()


@pytest.fixture
def fake_mac(monkeypatch):
    """Pretend to be a Mac: `say` lists voices and writes a WAV to the -o path."""
    calls = []

    def run(args, **kw):
        calls.append((args, kw))
        if args[:3] == ["say", "-v", "?"]:
            return types.SimpleNamespace(returncode=0, stdout=SAY_LIST, stderr="")
        Path(args[args.index("-o") + 1]).write_bytes(_wav_bytes())
        return types.SimpleNamespace(returncode=0, stdout=b"", stderr=b"")

    monkeypatch.setattr(lv, "engine", lambda: "say")
    monkeypatch.setattr(lv, "_run", run)
    monkeypatch.setattr(lv, "_voices", None)
    return calls


def test_parse_say_voices_keeps_german_only():
    assert lv.parse_say_voices(SAY_LIST) == ["Anna", "Anna (Premium)", "Eddy (German (Germany))",
                                             "Markus (Enhanced)", "Petra (Erweitert)"]


def test_best_voice_order_prefers_premium_then_enhanced_and_skips_novelty(fake_mac):
    names = lv.voices()
    assert names[0] == "Anna (Premium)"
    assert set(names[1:3]) == {"Markus (Enhanced)", "Petra (Erweitert)"}
    assert names[3] == "Anna"
    assert names[-1].startswith("Eddy")


def test_say_command_passes_text_on_stdin_and_asks_for_wav():
    args, kw = lv.build_command("say", "-v Schön", "Anna", True, Path("x.wav"))
    assert args[:3] == ["say", "-v", "Anna"]
    assert "--file-format=WAVE" in args and "--data-format=LEI16@22050" in args
    assert args[args.index("-r") + 1] == str(lv.SAY_SLOW_WPM)
    assert args[-2:] == ["-f", "-"]
    assert kw["input"] == "-v Schön".encode("utf-8")  # never on the command line, so it can't be read as a flag
    args, _ = lv.build_command("say", "Hallo", "Anna", False, Path("x.wav"))
    assert "-r" not in args


def test_sapi_command_uses_environment_not_the_command_line():
    args, kw = lv.build_command("sapi", "Hallo'; rm -rf /", "Microsoft Hedda Desktop", True, Path("o.wav"))
    assert "Hallo" not in " ".join(args)
    assert kw["env"]["DL_SAY_TEXT"] == "Hallo'; rm -rf /"
    assert kw["env"]["DL_SAY_VOICE"] == "Microsoft Hedda Desktop"
    assert kw["env"]["DL_SAY_RATE"] == "-3"
    assert kw["env"]["DL_SAY_OUT"] == "o.wav"


def test_parse_sapi_voices():
    out = "Microsoft David Desktop|en-US\r\nMicrosoft Hedda Desktop|de-DE\r\nMicrosoft Karsten Desktop|de-CH\r\n"
    assert lv.parse_sapi_voices(out) == ["Microsoft Hedda Desktop", "Microsoft Karsten Desktop"]


def test_speak_caches_and_keys_on_voice_and_speed(fake_mac):
    p1 = lv.speak("der Tisch")
    n = len(fake_mac)
    assert lv.speak("der  Tisch") == p1 and len(fake_mac) == n  # same text: from the cache, no new call
    assert fake_mac[-1][0][2] == "Anna (Premium)"  # the best voice by default
    p2 = lv.speak("der Tisch", slow=True)
    p3 = lv.speak("der Tisch", voice="Anna")
    p4 = lv.speak("der Tisch", voice="Not a voice")  # unknown names fall back to the best voice
    assert len({p1, p2, p3}) == 3 and p4 == p1
    assert fake_mac[-1][0][2] == "Anna"
    assert not list(p1.parent.glob("*.tmp.wav"))


def test_speak_errors(monkeypatch, fake_mac):
    with pytest.raises(lv.LocalVoiceError):
        lv.speak("   ")
    monkeypatch.setattr(lv, "_voices", [])
    with pytest.raises(lv.LocalVoiceError, match="No German voice"):
        lv.speak("Hallo")
    monkeypatch.setattr(lv, "engine", lambda: None)
    with pytest.raises(lv.LocalVoiceError):
        lv.speak("Hallo")


def test_failed_render_leaves_nothing_in_the_cache(monkeypatch, fake_mac):
    lv.voices()
    monkeypatch.setattr(lv, "_run", lambda args, **kw: types.SimpleNamespace(returncode=1, stdout=b"", stderr=b"boom"))
    with pytest.raises(lv.LocalVoiceError, match="boom"):
        lv.speak("Ein ganz neuer Satz.")
    with pytest.raises(lv.LocalVoiceError):
        lv.speak("Ein ganz neuer Satz.")  # still fails: no broken file was cached


def test_endpoints(client, fake_mac):
    assert client.get("/api/voice/local").json() == {"engine": "say", "voices": lv.voices()}
    r = client.post("/api/voice/local", json={"text": "Guten Morgen", "slow": True})
    assert r.status_code == 200 and r.headers["content-type"] == "audio/wav" and r.content.startswith(b"RIFF")
    assert client.post("/api/voice/local", json={"text": " "}).status_code == 400


def test_endpoint_without_a_voice(client, monkeypatch):
    monkeypatch.setattr(lv, "engine", lambda: None)
    monkeypatch.setattr(lv, "_voices", [])
    r = client.post("/api/voice/local", json={"text": "Hallo"})
    assert r.status_code == 503 and "voice" in r.json()["detail"]


def test_hear_settings_default_to_the_computer_voice(client):
    s = client.get("/api/settings").json()
    assert s["hear_gemini"] == "" and s["hear_rate"] == "normal" and s["hear_voice"] == ""
    s = client.put("/api/settings", json={"hear_rate": "slow", "hear_voice": "Microsoft Katja Online (Natural) - German (Germany)",
                                          "hear_gemini": "1"}).json()
    assert s["hear_rate"] == "slow" and s["hear_gemini"] == "1" and s["hear_voice"].startswith("Microsoft Katja")
    client.put("/api/settings", json={"hear_rate": "normal", "hear_voice": "", "hear_gemini": ""})


@pytest.mark.skipif(os.name != "nt" or lv.engine() != "sapi", reason="Windows System.Speech only")
def test_real_windows_voice_renders_a_wav(monkeypatch):
    monkeypatch.setattr(lv, "_voices", None)
    if not lv.voices():
        pytest.skip("no German SAPI voice installed")
    p = lv.speak("Hallo")
    with wave.open(str(p)) as w:
        assert w.getnframes() > 1000


@pytest.mark.skipif(sys.platform != "darwin", reason="macOS only")
def test_real_mac_say_renders_a_wav(monkeypatch):
    monkeypatch.setattr(lv, "_voices", None)
    if not lv.voices():
        pytest.skip("no German voice installed")
    with wave.open(str(lv.speak("Hallo"))) as w:
        assert w.getnframes() > 1000
