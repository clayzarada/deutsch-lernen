"""The computer's own German voice, rendered to a WAV file by the operating system.

The front end normally speaks with the window's Web Speech voices (instant, free, offline). This is the fallback for
when that has no German voice, mainly the Mac app's window: macOS has `say`, Windows has System.Speech through
PowerShell. Clips are cached like Gemini's, so a replay is instant.
"""
import hashlib
import os
import re
import shutil
import subprocess
import sys
import threading

from . import db

TIMEOUT = 30
SAY_SLOW_WPM = 125  # macOS default is about 175-200 words a minute
SAPI_RATE = {"normal": 0, "slow": -3}  # System.Speech: -10..10

# macOS "novelty" voices (Eloquence etc.) that exist for German but sound odd for learning words
_NOVELTY = {"eddy", "flo", "grandma", "grandpa", "reed", "rocko", "sandy", "shelley", "bad news", "good news",
            "bahh", "bells", "boing", "bubbles", "cellos", "wobble", "zarvox", "whisper", "jester", "organ", "superstar",
            "trinoids", "albert", "fred", "junior", "kathy", "ralph"}
_MAC_GOOD = ["anna", "petra", "markus", "yannick", "helena", "martin"]

_lock = threading.Lock()
_voices = None  # cached list of German voice names, best first


class LocalVoiceError(Exception):
    pass


def engine():
    """'say' on macOS, 'sapi' on Windows, None elsewhere (or when the tool is missing)."""
    if sys.platform == "darwin" and shutil.which("say"):
        return "say"
    if os.name == "nt" and _powershell():
        return "sapi"
    return None


def _powershell():
    return shutil.which("powershell") or shutil.which("powershell.exe")


def _run(args, **kw):
    if os.name == "nt":
        kw.setdefault("creationflags", getattr(subprocess, "CREATE_NO_WINDOW", 0))
    return subprocess.run(args, capture_output=True, timeout=TIMEOUT, **kw)


# ---------- listing voices ----------

_SAY_LINE = re.compile(r"^(?P<name>.+?)\s+(?P<lang>[a-z]{2,3}[_-][A-Za-z0-9]+)\s+#")


def parse_say_voices(out):
    """`say -v '?'` lines look like 'Anna (Premium)      de_DE    # Hallo, ich heiße Anna.' Returns German names."""
    names = []
    for line in out.splitlines():
        m = _SAY_LINE.match(line.strip())
        if m and m.group("lang").lower().startswith("de"):
            names.append(m.group("name").strip())
    return names


def voice_rank(name):
    """Higher is better: Premium > Enhanced > Anna and the other proper voices > anything else > novelty voices."""
    n = name.lower()
    base = n.split(" (")[0].strip()
    if base in _NOVELTY:
        return 0
    score = 10
    if "premium" in n:
        score = 100
    elif "enhanced" in n or "erweitert" in n:
        score = 80
    elif "natural" in n:
        score = 90
    if base in _MAC_GOOD:
        score += 10 - _MAC_GOOD.index(base)
    if "hedda" in n or "katja" in n or "stefan" in n:
        score += 5
    return score


SAPI_LIST = ("Add-Type -AssemblyName System.Speech; $s = New-Object System.Speech.Synthesis.SpeechSynthesizer; "
             "$s.GetInstalledVoices() | Where-Object { $_.Enabled } | ForEach-Object "
             "{ $_.VoiceInfo.Name + '|' + $_.VoiceInfo.Culture.Name }")


def parse_sapi_voices(out):
    names = []
    for line in out.splitlines():
        name, _, culture = line.strip().rpartition("|")
        if name and culture.lower().startswith("de"):
            names.append(name)
    return names


def voices(refresh=False):
    """German voice names this computer can render, best first (cached after the first look)."""
    global _voices
    with _lock:
        if _voices is not None and not refresh:
            return list(_voices)
        eng, found = engine(), []
        try:
            if eng == "say":
                r = _run(["say", "-v", "?"], text=True, encoding="utf-8", errors="replace")
                found = parse_say_voices(r.stdout or "")
            elif eng == "sapi":
                r = _run([_powershell(), "-NoProfile", "-NonInteractive", "-Command", SAPI_LIST],
                         text=True, encoding="utf-8", errors="replace")
                found = parse_sapi_voices(r.stdout or "")
        except (OSError, subprocess.SubprocessError):
            found = []
        _voices = sorted(found, key=voice_rank, reverse=True)
        return list(_voices)


def info():
    return {"engine": engine(), "voices": voices()}


# ---------- speaking ----------

SAPI_SPEAK = (
    "Add-Type -AssemblyName System.Speech; "
    "$s = New-Object System.Speech.Synthesis.SpeechSynthesizer; "
    "if ($env:DL_SAY_VOICE) { $s.SelectVoice($env:DL_SAY_VOICE) }; "
    "$s.Rate = [int]$env:DL_SAY_RATE; "
    "$f = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(22050, "
    "[System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono); "
    "$s.SetOutputToWaveFile($env:DL_SAY_OUT, $f); "
    "$s.Speak($env:DL_SAY_TEXT); $s.Dispose()"
)


def build_command(eng, text, voice, slow, out_path):
    """Returns (args, run_kwargs). The text never goes on a command line: stdin for `say`, an env var for PowerShell."""
    if eng == "say":
        args = ["say", "-v", voice, "-o", str(out_path), "--file-format=WAVE", "--data-format=LEI16@22050"]
        if slow:
            args += ["-r", str(SAY_SLOW_WPM)]
        args += ["-f", "-"]
        return args, {"input": text.encode("utf-8")}
    if eng == "sapi":
        env = {**os.environ, "DL_SAY_TEXT": text, "DL_SAY_VOICE": voice or "", "DL_SAY_OUT": str(out_path),
               "DL_SAY_RATE": str(SAPI_RATE["slow" if slow else "normal"])}
        return [_powershell() or "powershell", "-NoProfile", "-NonInteractive", "-Command", SAPI_SPEAK], {"env": env}
    raise LocalVoiceError("This computer has no built-in voice the app can use.")


def speak(text, voice="", slow=False):
    """Path to a cached WAV of `text` read by the computer's German voice."""
    text = " ".join(str(text).replace("…", " ").split())[:600]
    if not text:
        raise LocalVoiceError("Nothing to read.")
    eng = engine()
    if not eng:
        raise LocalVoiceError("This computer has no built-in voice the app can use.")
    names = voices()
    if not names:
        raise LocalVoiceError("No German voice is installed on this computer. On a Mac: System Settings → Accessibility → "
                              "Spoken Content → System voice → Manage Voices → German. On Windows: Settings → Time & "
                              "language → Speech → Add voices → Deutsch (Deutschland).")
    voice = voice if voice in names else names[0]
    key = hashlib.sha1(f"{eng}|{voice}|{'slow' if slow else 'normal'}|{text}".encode()).hexdigest()
    path = db.MEDIA / "cache" / f"local-{key}.wav"
    if path.exists() and path.stat().st_size > 44:
        return path
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(path.stem + f".{os.getpid()}.{threading.get_ident()}.tmp.wav")
    args, kw = build_command(eng, text, voice, slow, tmp)
    try:
        r = _run(args, **kw)
    except (OSError, subprocess.SubprocessError) as e:
        tmp.unlink(missing_ok=True)
        raise LocalVoiceError(f"The computer's voice didn't work: {e}")
    if r.returncode != 0 or not tmp.exists() or tmp.stat().st_size <= 44:
        tmp.unlink(missing_ok=True)
        err = r.stderr.decode("utf-8", "replace") if isinstance(r.stderr, bytes) else (r.stderr or "")
        raise LocalVoiceError(f"The computer's voice didn't work: {err.strip()[:200] or 'no audio'}")
    os.replace(tmp, path)
    return path
