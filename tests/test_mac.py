"""The Mac build and updater. GitHub builds the Mac app from release.yml, a learner's Mac builds it from
build_mac.command: both must build the same app. The updater's helper script must never lose the installed app."""
import os
import re
import shlex
import shutil
import stat
import subprocess
import sys
import zipfile
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent


def _command(text, start):
    """The shell command beginning with `start` (backslash continuations joined), split into words."""
    text = text.replace("\r\n", "\n")
    m = re.search(rf"^[ \t]*({re.escape(start)}(?:[^\n]*\\\n)*[^\n]*)$", text, re.M)
    assert m, f"no '{start}' command"
    return shlex.split(m.group(1).replace("\\\n", " "))


def test_release_workflow_builds_the_mac_app_like_build_mac_command():
    script = (ROOT / "build_mac.command").read_text(encoding="utf-8")
    workflow = (ROOT / ".github" / "workflows" / "release.yml").read_text(encoding="utf-8")
    assert _command(workflow, "pyinstaller ") == _command(script, "pyinstaller ")
    # The same packages, pywebview included (without it the app opens in the browser instead of its window).
    pip = [w for w in _command(script, "python -m pip install --quiet -r") if w != "--quiet"]
    assert _command(workflow, "python -m pip install -r requirements.txt") == pip
    # The window's helpers in launch_mac.py and the downloads it saves need these bundled.
    flags = _command(script, "pyinstaller ")
    assert flags[flags.index("--collect-all") + 1] == "webview"
    assert "launch_mac.py" == flags[-1]


def test_mac_kit_installer_has_unix_line_ends_and_runs(tmp_path):
    """Made on Windows the files have CRLF line ends; the installer script must still start on a Mac."""
    env = {**os.environ, "PACKAGE_OUT_DIR": str(tmp_path)}
    r = subprocess.run([sys.executable, str(ROOT / "make_mac_package.py")], env=env, capture_output=True, text=True,
                       timeout=120)
    assert r.returncode == 0, r.stderr
    with zipfile.ZipFile(tmp_path / "Deutsch-lernen-Mac.zip") as z:
        info = z.getinfo("Deutsch lernen for Mac/build_mac.command")
        data = z.read(info)
        assert data.startswith(b"#!/bin/bash\n") and b"\r" not in data
        assert (info.external_attr >> 16) & stat.S_IXUSR
        assert not any(n.endswith("keys.env") for n in z.namelist())


def test_mac_update_falls_back_to_download_when_the_app_cant_be_replaced(client, monkeypatch):
    from app import update
    monkeypatch.setattr(update, "_fetch", lambda: {"tag": "v99.0.0", "name": "", "notes": "", "published": "", "url": "",
                                                   "assets": {update.MAC_ASSET: "m"}})
    monkeypatch.setattr(update.sys, "frozen", True, raising=False)
    monkeypatch.setattr(update.sys, "platform", "darwin")
    monkeypatch.setattr(update, "mac_app_path", lambda: Path(
        "/private/var/folders/x/T/AppTranslocation/1234/d/Deutsch lernen.app"))
    assert update.status(force=True)["install"] == "manual"


@pytest.mark.skipif(os.name != "posix" or not shutil.which("sh") or os.geteuid() == 0,
                    reason="runs the Mac helper with a POSIX shell, as a normal user")
@pytest.mark.parametrize("case", ["ok", "copy-fails", "move-fails"])
def test_mac_update_helper_never_loses_the_app(tmp_path, case):
    from app import update
    apps = tmp_path / "Applications"
    app = apps / "Deutsch lernen.app"
    (app / "Contents").mkdir(parents=True)
    (app / "Contents" / "old").write_text("old")
    new = tmp_path / "work" / "staging" / "Deutsch lernen.app"
    (new / "Contents").mkdir(parents=True)
    (new / "Contents" / "new").write_text("new")
    fake = tmp_path / "bin"
    fake.mkdir()
    tools = {"open": "exit 0", "xattr": "exit 0",
             "ditto": "exit 1" if case == "copy-fails" else 'cp -R "$1" "$2"'}
    for name, body in tools.items():
        (fake / name).write_text(f"#!/bin/sh\n{body}\n")
        (fake / name).chmod(0o755)
    helper = tmp_path / "finish-update.sh"
    helper.write_text(update.MAC_HELPER.format(pid=999999))
    env = {**os.environ, "PATH": f"{fake}:{os.environ['PATH']}", "DL_APP": str(app), "DL_NEW": str(new),
           "DL_WORK": str(tmp_path / "work"), "DL_LOG": str(tmp_path / "app.log")}
    if case == "move-fails":
        apps.chmod(0o555)  # the folder can't be changed (another user's /Applications)
    try:
        subprocess.run(["sh", str(helper)], env=env, timeout=30, check=False)
    finally:
        apps.chmod(0o755)
    if case == "ok":
        assert (app / "Contents" / "new").exists() and not (app / "Contents" / "old").exists()
        assert not (apps / "Deutsch lernen.app.old").exists()
    else:
        assert (app / "Contents" / "old").read_text() == "old", "the installed app was damaged"
        assert "update:" in (tmp_path / "app.log").read_text()


def test_mac_window_allows_text_selection():
    """pywebview's text_select defaults to False, which makes the PDF reader and readings unselectable."""
    import ast
    tree = ast.parse((Path(__file__).resolve().parent.parent / "launch_mac.py").read_text(encoding="utf-8"))
    calls = [n for n in ast.walk(tree) if isinstance(n, ast.Call) and getattr(n.func, "attr", "") == "create_window"]
    assert calls and all(any(k.arg == "text_select" and getattr(k.value, "value", None) is True for k in c.keywords) for c in calls)

