#!/usr/bin/env python3
r"""
SiliconTrack — Windows Local Desktop App with Automatic Git Sync (Python Stdlib Only)
- Supports running directly (`python app.py`) AND frozen as a single-file `SiliconTrack.exe` (PyInstaller)
- Persists progress atomically to `d:\my_calender\data\progress.json` (falls back to `<exe_dir>\data\progress.json` on other PCs)
- Automatically runs `git pull` on startup to fetch the latest progress from GitHub
- Automatically commits & pushes ONLY `data/progress.json` after local changes (5s debounce + flush on window close)
- Performs conflict-free Smart JSON Merge if two PCs edit progress offline
"""

import datetime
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

# Resolve repository & data directory (supports SILICONTRACK_REPO_DIR override for isolated testing)
PREFERRED_REPO_DIR = Path(r"d:\my_calender")
_ENV_REPO_DIR = os.environ.get("SILICONTRACK_REPO_DIR", "").strip()
if _ENV_REPO_DIR:
    REPO_DIR = Path(_ENV_REPO_DIR).resolve()
elif PREFERRED_REPO_DIR.is_dir():
    REPO_DIR = PREFERRED_REPO_DIR
else:
    REPO_DIR = EXE_DIR

DATA_DIR = REPO_DIR / "data"
PROGRESS_FILE = DATA_DIR / "progress.json"
PROGRESS_REL_POSIX = "data/progress.json"
PROFILE_DIR = DATA_DIR / ".app-profile"
DEFAULT_PORT = 5179
DEFAULT_DEBOUNCE_SECONDS = float(os.environ.get("SILICONTRACK_SYNC_DEBOUNCE", "5.0"))

STATE_LOCK = threading.Lock()

STATUS_RANK = {"todo": 0, "in_progress": 1, "done": 2}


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


def merge_progress_states(local_state: dict, remote_state: dict) -> dict:
    """
    Conflict-free JSON merge for SiliconTrack progress.json when two machines edit offline.
    - Domains: union by id (remote order first, plus any local additions)
    - Topics: per-id choose newer updatedAt; on tie prefer higher progress status & preserve notes/links
    - ActivityLog: per-date max(local, remote) so no study streak/day is ever lost
    - Settings: keep local user preferences (theme, autoGitSync)
    """
    if not isinstance(remote_state, dict):
        return local_state
    if not isinstance(local_state, dict):
        return remote_state

    # 1. Merge domains
    merged_domains = []
    seen_domains = set()
    for src in (remote_state.get("domains") or [], local_state.get("domains") or []):
        for d in src:
            if isinstance(d, dict) and d.get("id") and d["id"] not in seen_domains:
                merged_domains.append(d)
                seen_domains.add(d["id"])

    # 2. Merge topics
    remote_topics = {
        t["id"]: t for t in (remote_state.get("topics") or [])
        if isinstance(t, dict) and t.get("id")
    }
    local_topics = {
        t["id"]: t for t in (local_state.get("topics") or [])
        if isinstance(t, dict) and t.get("id")
    }

    ordered_ids = []
    seen_t = set()
    for src in (remote_state.get("topics") or [], local_state.get("topics") or []):
        for t in src:
            if isinstance(t, dict) and t.get("id") and t["id"] not in seen_t:
                ordered_ids.append(t["id"])
                seen_t.add(t["id"])

    merged_topics = []
    for tid in ordered_ids:
        lt = local_topics.get(tid)
        rt = remote_topics.get(tid)
        if lt and not rt:
            merged_topics.append(lt)
            continue
        if rt and not lt:
            merged_topics.append(rt)
            continue

        # Both exist: pick winner by updatedAt, tie-break by status rank
        l_upd = lt.get("updatedAt") or ""
        r_upd = rt.get("updatedAt") or ""
        l_rank = STATUS_RANK.get(lt.get("status"), 0)
        r_rank = STATUS_RANK.get(rt.get("status"), 0)

        if l_upd > r_upd:
            primary, secondary = dict(lt), rt
        elif r_upd > l_upd:
            primary, secondary = dict(rt), lt
        elif l_rank >= r_rank:
            primary, secondary = dict(lt), rt
        else:
            primary, secondary = dict(rt), lt

        # If both modified on same day, keep higher progress rank
        if l_upd == r_upd and max(l_rank, r_rank) > STATUS_RANK.get(primary.get("status"), 0):
            higher = lt if l_rank >= r_rank else rt
            primary["status"] = higher.get("status", primary.get("status"))
            primary["completedAt"] = higher.get("completedAt") or primary.get("completedAt")

        # Never silently lose non-empty notes if primary has empty notes
        if not (primary.get("notes") or "").strip() and (secondary.get("notes") or "").strip():
            primary["notes"] = secondary["notes"]

        # Union personal links by URL
        seen_urls = set()
        merged_links = []
        for link_list in (primary.get("links") or [], secondary.get("links") or []):
            for lnk in link_list:
                if isinstance(lnk, dict) and lnk.get("url") and lnk["url"] not in seen_urls:
                    merged_links.append(lnk)
                    seen_urls.add(lnk["url"])
        primary["links"] = merged_links

        # Keep curated recommendedVideos if present in either
        if not primary.get("recommendedVideos") and secondary.get("recommendedVideos"):
            primary["recommendedVideos"] = secondary["recommendedVideos"]

        merged_topics.append(primary)

    # 3. Merge activityLog by taking max activity count per day
    merged_log = {}
    for log_map in (remote_state.get("activityLog") or {}, local_state.get("activityLog") or {}):
        if not isinstance(log_map, dict):
            continue
        for k, v in log_map.items():
            if isinstance(v, (int, float)) and v > 0:
                merged_log[k] = max(int(v), merged_log.get(k, 0))

    # 4. Keep local settings
    settings = dict(remote_state.get("settings") or {})
    settings.update(local_state.get("settings") or {})

    return {
        "version": max(int(local_state.get("version") or 1), int(remote_state.get("version") or 1)),
        "domains": merged_domains,
        "topics": merged_topics,
        "activityLog": merged_log,
        "settings": settings,
    }


class GitSyncManager:
    """Thread-safe Git auto-pull (startup) and debounced auto-push (data/progress.json only)."""

    def __init__(self, repo_dir: Path, debounce_seconds: float = DEFAULT_DEBOUNCE_SECONDS):
        self.repo_dir = repo_dir
        self.debounce_seconds = max(0.2, debounce_seconds)
        self.git_exe = shutil.which("git")
        self.lock = threading.Lock()
        self.status_lock = threading.Lock()
        self.timer_lock = threading.Lock()
        self.debounce_timer: threading.Timer | None = None
        self.startup_pull_done = threading.Event()

        self.available = bool(self.git_exe and (self.repo_dir / ".git").exists())
        self.branch = self._detect_branch() if self.available else "main"
        self.enabled = self._load_initial_enabled()
        self.pending_push = False
        self.pulled_new_data = False

        self._status = {
            "available": self.available,
            "enabled": self.enabled,
            "state": "idle" if self.available else "unavailable",
            "message": "Sẵn sàng đồng bộ GitHub" if self.available else "Không tìm thấy Git repository",
            "lastSyncAt": None,
            "branch": self.branch,
            "updatedFromRemote": False,
        }

    def _load_initial_enabled(self) -> bool:
        existing = read_progress_file()
        if isinstance(existing, dict):
            settings = existing.get("settings")
            if isinstance(settings, dict) and "autoGitSync" in settings:
                return bool(settings["autoGitSync"])
        return True

    def _now_hhmm(self) -> str:
        return datetime.datetime.now().strftime("%H:%M")

    def _set_status(self, **kwargs) -> None:
        with self.status_lock:
            self._status.update(kwargs)
            self._status["enabled"] = self.enabled
            self._status["available"] = self.available

    def get_status(self) -> dict:
        with self.status_lock:
            return dict(self._status)

    def set_enabled(self, enabled: bool) -> None:
        self.enabled = bool(enabled)
        if not self.enabled:
            with self.timer_lock:
                if self.debounce_timer is not None:
                    self.debounce_timer.cancel()
                    self.debounce_timer = None
            self.pending_push = False
            self._set_status(state="paused", message="Auto Git Sync đang tắt")
        else:
            self._set_status(state="idle", message="Auto Git Sync đang bật")

    def _run_git(self, args: list[str], timeout: float = 20.0) -> tuple[int, str, str]:
        if not self.available or not self.git_exe:
            return 1, "", "Git không khả dụng"
        env = os.environ.copy()
        env["GIT_TERMINAL_PROMPT"] = "0"
        env["GCM_INTERACTIVE"] = "never"
        creationflags = subprocess.CREATE_NO_WINDOW if sys.platform == "win32" else 0
        try:
            proc = subprocess.run(
                [self.git_exe, *args],
                cwd=str(self.repo_dir),
                env=env,
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
                timeout=timeout,
                creationflags=creationflags,
            )
            return proc.returncode, proc.stdout.strip(), proc.stderr.strip()
        except subprocess.TimeoutExpired:
            return 124, "", "Hết thời gian kết nối GitHub (timeout)"
        except Exception as exc:
            return 1, "", str(exc)

    def _detect_branch(self) -> str:
        code, out, _ = self._run_git(["rev-parse", "--abbrev-ref", "HEAD"], timeout=5)
        if code == 0 and out and out != "HEAD":
            return out
        return "main"

    def _has_remote_origin(self) -> bool:
        code, out, _ = self._run_git(["remote"], timeout=5)
        return code == 0 and "origin" in out.splitlines()

    def _is_progress_dirty(self) -> bool:
        code, out, _ = self._run_git(["status", "--porcelain", "--", PROGRESS_REL_POSIX], timeout=5)
        return code == 0 and bool(out.strip())

    def _ahead_behind(self) -> tuple[int, int]:
        code, out, _ = self._run_git(
            ["rev-list", "--left-right", "--count", f"HEAD...origin/{self.branch}"],
            timeout=5,
        )
        if code != 0 or not out:
            return 0, 0
        parts = out.split()
        if len(parts) != 2:
            return 0, 0
        try:
            return int(parts[0]), int(parts[1])
        except ValueError:
            return 0, 0

    def _read_remote_progress_json(self):
        code, out, _ = self._run_git(["show", f"origin/{self.branch}:{PROGRESS_REL_POSIX}"], timeout=8)
        if code != 0 or not out:
            return None
        try:
            return json.loads(out)
        except Exception:
            return None

    def _backup_local_progress(self) -> None:
        if PROGRESS_FILE.is_file():
            stamp = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
            backup_path = DATA_DIR / f"progress.conflict-backup-{stamp}.json"
            try:
                shutil.copy2(PROGRESS_FILE, backup_path)
            except Exception:
                pass

    def _commit_progress_only(self) -> tuple[bool, str]:
        if not PROGRESS_FILE.is_file() or not self._is_progress_dirty():
            return False, ""

        # Build concise summary commit message
        state_data = read_progress_file()
        done_str = ""
        if isinstance(state_data, dict) and isinstance(state_data.get("topics"), list):
            total = len(state_data["topics"])
            done = sum(1 for t in state_data["topics"] if isinstance(t, dict) and t.get("status") == "done")
            done_str = f"{done}/{total} done - "
        stamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M")
        msg = f"sync(progress): {done_str}{stamp}"

        code, _, err = self._run_git(["add", "--", PROGRESS_REL_POSIX], timeout=10)
        if code != 0:
            return False, err or "git add thất bại"

        # Commit ONLY data/progress.json (never sweeps unrelated source edits)
        code, _, err = self._run_git(["commit", "--only", PROGRESS_REL_POSIX, "-m", msg], timeout=15)
        if code != 0:
            if "nothing to commit" in (err or "").lower():
                return False, ""
            return False, err or "git commit thất bại"
        return True, ""

    def pull_on_startup_async(self) -> None:
        if not self.available or not self.enabled:
            self.startup_pull_done.set()
            return

        def _worker():
            try:
                self.pull_latest(trigger_push_if_merged=True)
            finally:
                self.startup_pull_done.set()

        threading.Thread(target=_worker, daemon=True).start()

    def wait_for_startup_pull(self, timeout: float = 4.0) -> None:
        self.startup_pull_done.wait(timeout=timeout)

    def pull_latest(self, trigger_push_if_merged: bool = False) -> dict:
        if not self.available:
            return self.get_status()
        if not self._has_remote_origin():
            self._set_status(state="error", message="Chưa cấu hình remote origin")
            return self.get_status()

        with self.lock:
            self._set_status(state="pulling", message="Đang git pull từ GitHub...", updatedFromRemote=False)
            code, _, err = self._run_git(["fetch", "origin", self.branch], timeout=15)
            if code != 0:
                short_err = (err.splitlines()[0] if err else "Không kết nối được GitHub")[:90]
                self._set_status(state="offline", message=f"Offline / Lỗi pull: {short_err}")
                return self.get_status()

            ahead, behind = self._ahead_behind()
            if behind == 0:
                self._set_status(
                    state="synced",
                    message="Đã cập nhật mới nhất từ GitHub",
                    lastSyncAt=self._now_hhmm(),
                    updatedFromRemote=False,
                )
                return self.get_status()

            local_dirty = self._is_progress_dirty()
            before_bytes = PROGRESS_FILE.read_bytes() if PROGRESS_FILE.is_file() else b""

            if not local_dirty and ahead == 0:
                # Fast-forward cleanly
                p_code, _, p_err = self._run_git(["pull", "--ff-only", "origin", self.branch], timeout=20)
                if p_code == 0:
                    after_bytes = PROGRESS_FILE.read_bytes() if PROGRESS_FILE.is_file() else b""
                    changed = after_bytes != before_bytes
                    self._set_status(
                        state="synced",
                        message="Đã kéo tiến độ mới từ GitHub" if changed else "Đã đồng bộ GitHub",
                        lastSyncAt=self._now_hhmm(),
                        updatedFromRemote=changed,
                    )
                    return self.get_status()

            # Non-trivial divergence or local dirty progress.json -> Smart JSON Merge!
            local_json = read_progress_file()
            remote_json = self._read_remote_progress_json()
            merged_json = None
            if local_json is not None and remote_json is not None:
                self._backup_local_progress()
                merged_json = merge_progress_states(local_json, remote_json)

            # Commit local progress first if dirty so rebase/merge has clean state for progress.json
            if local_dirty:
                self._commit_progress_only()

            # Try rebase with autostash (protects any unrelated working-tree code edits)
            r_code, _, r_err = self._run_git(["pull", "--rebase", "--autostash", "origin", self.branch], timeout=25)
            if r_code != 0:
                # Abort conflicted rebase cleanly and resolve via Smart JSON Merge on top of origin/branch
                self._run_git(["rebase", "--abort"], timeout=10)
                # Ensure branch includes remote history cleanly using ours/theirs fallback on progress.json
                m_code, _, m_err = self._run_git(
                    ["merge", "-X", "theirs", "--no-edit", f"origin/{self.branch}"],
                    timeout=20,
                )
                if m_code != 0:
                    self._run_git(["merge", "--abort"], timeout=10)
                    short_err = (m_err or r_err or "Xung đột Git cần xử lý thủ công").splitlines()[0][:90]
                    self._set_status(state="error", message=f"Lỗi đồng bộ: {short_err}")
                    return self.get_status()

            if merged_json is not None:
                write_progress_file(merged_json)
                if trigger_push_if_merged and self.enabled:
                    self.pending_push = True

            after_bytes = PROGRESS_FILE.read_bytes() if PROGRESS_FILE.is_file() else b""
            changed = after_bytes != before_bytes
            self._set_status(
                state="synced",
                message="Đã đồng bộ & gộp tiến độ từ GitHub" if changed else "Đã đồng bộ GitHub",
                lastSyncAt=self._now_hhmm(),
                updatedFromRemote=changed,
            )

        if self.pending_push and trigger_push_if_merged and self.enabled:
            self.schedule_push(delay=1.0)

        return self.get_status()

    def schedule_push(self, delay: float | None = None) -> dict:
        if not self.available or not self.enabled:
            return self.get_status()

        wait_sec = self.debounce_seconds if delay is None else max(0.1, delay)
        self.pending_push = True
        self._set_status(
            state="pending",
            message=f"Chờ đồng bộ GitHub ({int(round(wait_sec))}s)...",
            updatedFromRemote=False,
        )

        with self.timer_lock:
            if self.debounce_timer is not None:
                self.debounce_timer.cancel()
            timer = threading.Timer(wait_sec, self._debounced_push_worker)
            timer.daemon = True
            self.debounce_timer = timer
            timer.start()

        return self.get_status()

    def _debounced_push_worker(self) -> None:
        if not self.enabled:
            return
        self.push_progress_now(timeout=25.0)

    def push_progress_now(self, timeout: float = 25.0) -> dict:
        if not self.available:
            return self.get_status()
        if not self._has_remote_origin():
            self._set_status(state="error", message="Chưa cấu hình remote origin")
            return self.get_status()

        with self.timer_lock:
            if self.debounce_timer is not None:
                self.debounce_timer.cancel()
                self.debounce_timer = None

        with self.lock:
            self.pending_push = False
            self._set_status(state="pushing", message="Đang git push lên GitHub...", updatedFromRemote=False)

            committed, c_err = self._commit_progress_only()
            if c_err:
                short_err = c_err.splitlines()[0][:90]
                self._set_status(state="error", message=f"Lỗi commit: {short_err}")
                return self.get_status()

            ahead, _ = self._ahead_behind()
            if not committed and ahead == 0:
                self._set_status(
                    state="synced",
                    message="Đã đồng bộ GitHub",
                    lastSyncAt=self._now_hhmm(),
                    updatedFromRemote=False,
                )
                return self.get_status()

            p_code, _, p_err = self._run_git(["push", "origin", self.branch], timeout=timeout)
            if p_code == 0:
                self._set_status(
                    state="synced",
                    message="Đã tự động push lên GitHub",
                    lastSyncAt=self._now_hhmm(),
                    updatedFromRemote=False,
                )
                return self.get_status()

            # If rejected because remote moved ahead, pull + smart-merge and retry push once
            err_lower = (p_err or "").lower()
            retry_needed = any(
                k in err_lower for k in ("non-fast-forward", "fetch first", "rejected", "updates were rejected")
            )

        if retry_needed:
            pull_res = self.pull_latest(trigger_push_if_merged=False)
            if pull_res.get("state") in ("synced", "idle"):
                with self.lock:
                    self._commit_progress_only()
                    p_code2, _, p_err2 = self._run_git(["push", "origin", self.branch], timeout=timeout)
                    if p_code2 == 0:
                        self._set_status(
                            state="synced",
                            message="Đã gộp & push lên GitHub",
                            lastSyncAt=self._now_hhmm(),
                            updatedFromRemote=True,
                        )
                        return self.get_status()
                    p_err = p_err2

        short_err = (p_err.splitlines()[0] if p_err else "Không thể push lên GitHub")[:90]
        self._set_status(state="offline", message=f"Chưa push được: {short_err}")
        return self.get_status()

    def sync_now_async(self) -> dict:
        if not self.available:
            return self.get_status()
        self._set_status(state="pulling", message="Đang đồng bộ GitHub...", updatedFromRemote=False)

        def _worker():
            self.pull_latest(trigger_push_if_merged=False)
            self.push_progress_now(timeout=25.0)

        threading.Thread(target=_worker, daemon=True).start()
        return self.get_status()

    def flush_on_exit(self) -> None:
        if not self.available or not self.enabled:
            return
        with self.timer_lock:
            had_timer = self.debounce_timer is not None
            if self.debounce_timer is not None:
                self.debounce_timer.cancel()
                self.debounce_timer = None
        if had_timer or self.pending_push or self._is_progress_dirty():
            self.push_progress_now(timeout=15.0)


GIT_SYNC = GitSyncManager(REPO_DIR)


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
        query = urllib.parse.parse_qs(parsed.query)

        if path == "/api/health":
            self._send_json({
                "ok": True,
                "mode": "desktop",
                "frozen": bool(getattr(sys, "frozen", False)),
                "storagePath": str(PROGRESS_FILE),
                "hasSavedFile": PROGRESS_FILE.is_file(),
                "gitSync": GIT_SYNC.get_status(),
            })
            return

        if path == "/api/state":
            if query.get("wait_pull", ["0"])[0] == "1":
                GIT_SYNC.wait_for_startup_pull(timeout=4.0)
            data = read_progress_file()
            sync_status = GIT_SYNC.get_status()
            if data is None:
                self._send_json({"exists": False, "state": None, "syncStatus": sync_status})
            else:
                self._send_json({"exists": True, "state": data, "syncStatus": sync_status})
            return

        if path == "/api/sync/status":
            self._send_json({"ok": True, "syncStatus": GIT_SYNC.get_status()})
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

                prev_data = read_progress_file()
                prev_serialized = json.dumps(prev_data, sort_keys=True, ensure_ascii=False) if prev_data else ""
                new_serialized = json.dumps(body, sort_keys=True, ensure_ascii=False)

                write_progress_file(body)

                # Update autoGitSync preference
                settings = body.get("settings")
                if isinstance(settings, dict) and "autoGitSync" in settings:
                    GIT_SYNC.set_enabled(bool(settings["autoGitSync"]))

                # Trigger debounced auto-push only when progress actually changed
                if GIT_SYNC.enabled and new_serialized != prev_serialized:
                    GIT_SYNC.schedule_push()

                self._send_json({
                    "ok": True,
                    "savedTo": str(PROGRESS_FILE),
                    "syncStatus": GIT_SYNC.get_status(),
                })
            except Exception as exc:
                self._send_json({"ok": False, "error": str(exc)}, HTTPStatus.INTERNAL_SERVER_ERROR)
            return

        if path == "/api/sync/now":
            status = GIT_SYNC.sync_now_async()
            self._send_json({"ok": True, "syncStatus": status})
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
    skip_startup_pull = "--no-startup-pull" in sys.argv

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

    # Kick off automatic git pull immediately in parallel with window launch
    if not skip_startup_pull:
        GIT_SYNC.pull_on_startup_async()
    else:
        GIT_SYNC.startup_pull_done.set()

    if headless_mode:
        print(f"SiliconTrack server running at {url} (storage: {PROGRESS_FILE})", flush=True)
        try:
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            pass
        finally:
            GIT_SYNC.flush_on_exit()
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
        # Flush any pending debounced progress push before exiting
        GIT_SYNC.flush_on_exit()
        server.shutdown()
        server.server_close()


if __name__ == "__main__":
    main()
