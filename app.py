#!/usr/bin/env python3
r"""
SiliconTrack — Windows Local Desktop App (Python Standard Library Only)
- Supports running directly (`python app.py`) AND frozen as a single-file `SiliconTrack.exe` (PyInstaller)
- Persists progress atomically to `d:\my_calender\data\progress.json` (falls back to `<exe_dir>\data\progress.json` on other PCs)
- Opens an independent native App Mode window (no browser tabs or URL bar)
- Automatically shuts down the local server cleanly when the desktop app window closes
"""

import json
import os
import shutil
import socket
import subprocess
import sys
import threading
import time
import urllib.parse
import webbrowser
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

# Resolve bundled static assets (PyInstaller _MEIPASS vs source folder)
if getattr(sys, "frozen", False) and hasattr(sys, "_MEIPASS"):
    STATIC_DIR = Path(sys._MEIPASS)
    EXE_DIR = Path(sys.executable).resolve().parent
else:
    STATIC_DIR = Path(__file__).resolve().parent
    EXE_DIR = STATIC_DIR

# Fixed project workspace data directory (syncs cleanly with Git in d:\my_calender)
PREFERRED_REPO_DIR = Path(r"d:\my_calender")
if PREFERRED_REPO_DIR.is_dir():
    DATA_DIR = PREFERRED_REPO_DIR / "data"
else:
    DATA_DIR = EXE_DIR / "data"

PROGRESS_FILE = DATA_DIR / "progress.json"
PROFILE_DIR = DATA_DIR / ".app-profile"
DEFAULT_PORT = 5179

STATE_LOCK = threading.Lock()


def ensure_data_dir() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)


def find_free_port(preferred: int = DEFAULT_PORT) -> int:
    for port in (preferred, 0):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            try:
                s.bind(("127.0.0.1", port))
                return s.getsockname()[1]
            except OSError:
                continue
    raise RuntimeError("Could not find a free local TCP port.")


def read_progress_file():
    with STATE_LOCK:
        if not PROGRESS_FILE.is_file():
            return None
        try:
            with PROGRESS_FILE.open("r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            return None


def write_progress_file(payload: dict) -> None:
    ensure_data_dir()
    tmp_file = DATA_DIR / "progress.json.tmp"
    with STATE_LOCK:
        with tmp_file.open("w", encoding="utf-8") as f:
            json.dump(payload, f, ensure_ascii=False, indent=2)
            f.flush()
            os.fsync(f.fileno())
        os.replace(tmp_file, PROGRESS_FILE)


class SiliconTrackHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(STATIC_DIR), **kwargs)

    def log_message(self, format, *args):
        if os.environ.get("SILICONTRACK_DEBUG") == "1":
            super().log_message(format, *args)

    def _send_json(self, data: dict, status: int = HTTPStatus.OK) -> None:
        raw = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(raw)

    def _read_json_body(self):
        length = int(self.headers.get("Content-Length", "0") or "0")
        if length <= 0 or length > 20 * 1024 * 1024:
            return None
        raw = self.rfile.read(length)
        return json.loads(raw.decode("utf-8"))

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path == "/api/health":
            self._send_json({
                "ok": True,
                "mode": "desktop",
                "frozen": bool(getattr(sys, "frozen", False)),
                "storagePath": str(PROGRESS_FILE),
                "hasSavedFile": PROGRESS_FILE.is_file(),
            })
            return

        if path == "/api/state":
            data = read_progress_file()
            if data is None:
                self._send_json({"exists": False, "state": None})
            else:
                self._send_json({"exists": True, "state": data})
            return

        # Restrict direct HTTP access to internal repo/binary files
        blocked_prefixes = ("/data/", "/.git", "/build/", "/dist/")
        blocked_suffixes = (".py", ".bat", ".exe", ".spec")
        if path.startswith(blocked_prefixes) or path.endswith(blocked_suffixes):
            self.send_error(HTTPStatus.FORBIDDEN, "Forbidden")
            return

        super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path == "/api/state":
            try:
                body = self._read_json_body()
                if (
                    not isinstance(body, dict)
                    or not isinstance(body.get("domains"), list)
                    or not isinstance(body.get("topics"), list)
                ):
                    self._send_json({"ok": False, "error": "Invalid state payload"}, HTTPStatus.BAD_REQUEST)
                    return
                write_progress_file(body)
                self._send_json({"ok": True, "savedTo": str(PROGRESS_FILE)})
            except Exception as exc:
                self._send_json({"ok": False, "error": str(exc)}, HTTPStatus.INTERNAL_SERVER_ERROR)
            return

        if path == "/api/open-data-folder":
            try:
                ensure_data_dir()
                if sys.platform == "win32":
                    os.startfile(str(DATA_DIR))
                elif sys.platform == "darwin":
                    subprocess.Popen(["open", str(DATA_DIR)])
                else:
                    subprocess.Popen(["xdg-open", str(DATA_DIR)])
                self._send_json({"ok": True, "path": str(DATA_DIR)})
            except Exception as exc:
                self._send_json({"ok": False, "error": str(exc)}, HTTPStatus.INTERNAL_SERVER_ERROR)
            return

        self.send_error(HTTPStatus.NOT_FOUND, "Not Found")


def find_app_browser() -> str | None:
    """Locate Microsoft Edge or Google Chrome on Windows for native --app window mode."""
    candidates = []
    if sys.platform == "win32":
        program_files = [
            os.environ.get("PROGRAMFILES", r"C:\Program Files"),
            os.environ.get("PROGRAMFILES(X86)", r"C:\Program Files (x86)"),
            os.environ.get("LOCALAPPDATA", ""),
        ]
        rel_paths = [
            r"Microsoft\Edge\Application\msedge.exe",
            r"Google\Chrome\Application\chrome.exe",
            r"BraveSoftware\Brave-Browser\Application\brave.exe",
        ]
        for base in program_files:
            if not base:
                continue
            for rel in rel_paths:
                p = Path(base) / rel
                if p.is_file():
                    candidates.append(str(p))

    for name in ("msedge", "chrome", "google-chrome", "chromium"):
        found = shutil.which(name)
        if found:
            candidates.append(found)

    return candidates[0] if candidates else None


def launch_desktop_window(url: str) -> subprocess.Popen | None:
    browser_exe = find_app_browser()
    if not browser_exe:
        webbrowser.open(url)
        return None

    PROFILE_DIR.mkdir(parents=True, exist_ok=True)
    cmd = [
        browser_exe,
        f"--app={url}",
        f"--user-data-dir={PROFILE_DIR}",
        "--window-size=1380,860",
        "--no-first-run",
        "--no-default-browser-check",
        "--disable-extensions",
    ]
    creationflags = subprocess.CREATE_NO_WINDOW if sys.platform == "win32" else 0
    return subprocess.Popen(cmd, creationflags=creationflags)


def main() -> None:
    ensure_data_dir()
    headless_mode = "--server-only" in sys.argv

    port = DEFAULT_PORT
    for arg in sys.argv[1:]:
        if arg.startswith("--port="):
            port = int(arg.split("=", 1)[1])

    port = find_free_port(port)
    url = f"http://127.0.0.1:{port}"

    server = ThreadingHTTPServer(("127.0.0.1", port), SiliconTrackHandler)
    server.daemon_threads = True

    server_thread = threading.Thread(target=server.serve_forever, daemon=True)
    server_thread.start()

    if headless_mode:
        print(f"SiliconTrack server running at {url} (storage: {PROGRESS_FILE})", flush=True)
        try:
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            pass
        finally:
            server.shutdown()
            server.server_close()
        return

    proc = launch_desktop_window(url)
    try:
        if proc is not None:
            proc.wait()
        else:
            while True:
                time.sleep(1)
    except KeyboardInterrupt:
        pass
    finally:
        server.shutdown()
        server.server_close()


if __name__ == "__main__":
    main()
