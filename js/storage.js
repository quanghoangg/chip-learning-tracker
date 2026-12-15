/* ==========================================================================
   SiliconTrack — State Persistence, Activity Logging & JSON Backup
   ========================================================================== */

(function (global) {
  "use strict";

  const ST = (global.SiliconTrack = global.SiliconTrack || {});
  const STORAGE_KEY = "silicontrack_state_v1";
  const SCHEMA_VERSION = 1;

  const VALID_STATUSES = new Set(["todo", "in_progress", "done"]);
  const VALID_LEVELS = new Set(["foundation", "core", "advanced"]);

  let desktopMode = false;
  let desktopStoragePath = "";
  let lastSyncStatus = null;
  let saveQueue = Promise.resolve(true);
  const syncListeners = new Set();

  function notifySyncStatus(statusObj) {
    if (!statusObj || typeof statusObj !== "object") return;
    lastSyncStatus = statusObj;
    syncListeners.forEach((fn) => {
      try {
        fn(statusObj);
      } catch (_) {
        /* ignore listener errors */
      }
    });
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  /**
   * Format a Date object into local YYYY-MM-DD (avoids UTC timezone drift).
   */
  function getLocalDateKey(date) {
    const d = date instanceof Date ? date : new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  /**
   * Format YYYY-MM-DD into Vietnamese display format DD/MM/YYYY.
   */
  function formatDateVN(dateKey) {
    if (!dateKey || typeof dateKey !== "string") return "";
    const parts = dateKey.split("-");
    if (parts.length !== 3) return dateKey;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  function sanitizeUrl(url) {
    if (typeof url !== "string") return "";
    const trimmed = url.trim();
    if (!trimmed) return "";
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    if (/^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+/.test(trimmed)) {
      return "https://" + trimmed;
    }
    return "";
  }

  function createDefaultState(theme) {
    return {
      version: SCHEMA_VERSION,
      domains: deepClone(ST.DEFAULT_DOMAINS || []),
      topics: deepClone(ST.DEFAULT_TOPICS || []),
      activityLog: {},
      settings: {
        theme: theme === "light" ? "light" : "dark",
        autoGitSync: true
      }
    };
  }

  function normalizeState(raw) {
    if (!raw || typeof raw !== "object") {
      return createDefaultState("dark");
    }

    const domains = Array.isArray(raw.domains) && raw.domains.length > 0
      ? raw.domains
          .filter((d) => d && typeof d.id === "string" && typeof d.name === "string")
          .map((d) => ({
            id: d.id.trim(),
            name: d.name.trim(),
            shortName: (d.shortName || d.name).trim(),
            icon: typeof d.icon === "string" ? d.icon : "layers",
            color: typeof d.color === "string" ? d.color : "#22d3ee",
            description: typeof d.description === "string" ? d.description.trim() : ""
          }))
      : deepClone(ST.DEFAULT_DOMAINS || []);

    const domainIds = new Set(domains.map((d) => d.id));
    const fallbackDomainId = domains[0] ? domains[0].id : "custom";
    const defaultVideoMap = new Map(
      (ST.DEFAULT_TOPICS || []).map((dt) => [dt.id, Array.isArray(dt.recommendedVideos) ? dt.recommendedVideos : []])
    );

    const seenTopicIds = new Set();
    const topics = Array.isArray(raw.topics)
      ? raw.topics
          .filter((t) => t && typeof t.id === "string" && typeof t.title === "string")
          .map((t) => {
            let id = t.id.trim();
            while (seenTopicIds.has(id)) {
              id = `${id}-${Math.random().toString(36).slice(2, 6)}`;
            }
            seenTopicIds.add(id);

            const links = Array.isArray(t.links)
              ? t.links
                  .filter((l) => l && typeof l.url === "string")
                  .map((l) => {
                    const cleanUrl = sanitizeUrl(l.url);
                    if (!cleanUrl) return null;
                    return {
                      title: typeof l.title === "string" && l.title.trim() ? l.title.trim() : cleanUrl,
                      url: cleanUrl
                    };
                  })
                  .filter(Boolean)
              : [];

            const keywords = Array.isArray(t.keywords)
              ? t.keywords.map((k) => String(k).trim()).filter(Boolean)
              : [];

            const rawVideos = Array.isArray(t.recommendedVideos) && t.recommendedVideos.length > 0
              ? t.recommendedVideos
              : defaultVideoMap.get(id) || [];

            const recommendedVideos = rawVideos
              .filter((v) => v && typeof v.url === "string")
              .map((v) => {
                const cleanUrl = sanitizeUrl(v.url);
                if (!cleanUrl) return null;
                return {
                  title: typeof v.title === "string" && v.title.trim() ? v.title.trim() : cleanUrl,
                  channel: typeof v.channel === "string" ? v.channel.trim() : "",
                  url: cleanUrl,
                  lang: v.lang === "VI" ? "VI" : "EN",
                  meta: typeof v.meta === "string" ? v.meta.trim() : ""
                };
              })
              .filter(Boolean);

            return {
              id,
              domainId: domainIds.has(t.domainId) ? t.domainId : fallbackDomainId,
              title: t.title.trim(),
              level: VALID_LEVELS.has(t.level) ? t.level : "core",
              status: VALID_STATUSES.has(t.status) ? t.status : "todo",
              summary: typeof t.summary === "string" ? t.summary.trim() : "",
              keywords,
              recommendedVideos,
              notes: typeof t.notes === "string" ? t.notes : "",
              links,
              updatedAt: typeof t.updatedAt === "string" ? t.updatedAt : null,
              completedAt: typeof t.completedAt === "string" ? t.completedAt : null
            };
          })
      : deepClone(ST.DEFAULT_TOPICS || []);

    const activityLog = {};
    if (raw.activityLog && typeof raw.activityLog === "object") {
      Object.keys(raw.activityLog).forEach((k) => {
        if (/^\d{4}-\d{2}-\d{2}$/.test(k)) {
          const val = Number(raw.activityLog[k]);
          if (Number.isFinite(val) && val > 0) {
            activityLog[k] = Math.floor(val);
          }
        }
      });
    }

    const theme = raw.settings && raw.settings.theme === "light" ? "light" : "dark";
    const autoGitSync =
      raw.settings && typeof raw.settings.autoGitSync === "boolean"
        ? raw.settings.autoGitSync
        : true;

    return {
      version: SCHEMA_VERSION,
      domains,
      topics,
      activityLog,
      settings: { theme, autoGitSync }
    };
  }

  function loadState() {
    try {
      const stored = global.localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        const fresh = createDefaultState("dark");
        saveState(fresh);
        return fresh;
      }
      const parsed = JSON.parse(stored);
      return normalizeState(parsed);
    } catch (err) {
      console.warn("[SiliconTrack] Failed to load state, using defaults:", err);
      return createDefaultState("dark");
    }
  }

  function saveState(state) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.error("[SiliconTrack] Failed to save to localStorage:", err);
    }

    if (desktopMode) {
      const snapshot = JSON.stringify(state);
      saveQueue = saveQueue
        .then(() =>
          fetch("/api/state", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: snapshot
          })
        )
        .then(async (res) => {
          if (res.ok) {
            try {
              const payload = await res.json();
              if (payload && payload.syncStatus) {
                notifySyncStatus(payload.syncStatus);
              }
            } catch (_) {
              /* ignore */
            }
          }
          return res.ok;
        })
        .catch((err) => {
          console.error("[SiliconTrack] Failed to save to disk:", err);
          return false;
        });
    }
    return true;
  }

  /**
   * Async bootstrap: detects local Python desktop backend (`app.py` / `SiliconTrack.exe`).
   * Waits briefly for startup `git pull`, then loads `data/progress.json`.
   * Falls back cleanly to `localStorage` when opened statically or on GitHub Pages.
   */
  async function loadStateAsync() {
    const canProbeApi =
      global.location &&
      (global.location.protocol === "http:" || global.location.protocol === "https:");

    if (canProbeApi) {
      try {
        const healthRes = await fetch("/api/health", { cache: "no-store" });
        if (healthRes.ok) {
          const health = await healthRes.json();
          if (health && health.ok && health.mode === "desktop") {
            desktopMode = true;
            desktopStoragePath = health.storagePath || "data/progress.json";
            if (health.gitSync) notifySyncStatus(health.gitSync);

            const stateRes = await fetch("/api/state?wait_pull=1", { cache: "no-store" });
            if (stateRes.ok) {
              const body = await stateRes.json();
              if (body && body.syncStatus) notifySyncStatus(body.syncStatus);
              if (body && body.exists && body.state) {
                const normalized = normalizeState(body.state);
                try {
                  global.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
                } catch (_) {
                  /* ignore localStorage mirror errors */
                }
                return normalized;
              }
            }

            // First run in Desktop mode: seed from existing localStorage or defaults and save to disk
            const seeded = loadState();
            saveState(seeded);
            return seeded;
          }
        }
      } catch (_) {
        // Not running under desktop backend -> fallback silently to localStorage
      }
    }

    desktopMode = false;
    return loadState();
  }

  async function reloadFromDisk() {
    if (!desktopMode) return null;
    try {
      const res = await fetch("/api/state", { cache: "no-store" });
      if (!res.ok) return null;
      const body = await res.json();
      if (body && body.syncStatus) notifySyncStatus(body.syncStatus);
      if (body && body.exists && body.state) {
        const normalized = normalizeState(body.state);
        try {
          global.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
        } catch (_) {
          /* ignore */
        }
        return normalized;
      }
    } catch (_) {
      return null;
    }
    return null;
  }

  async function fetchSyncStatus() {
    if (!desktopMode) return null;
    try {
      const res = await fetch("/api/sync/status", { cache: "no-store" });
      if (!res.ok) return null;
      const body = await res.json();
      if (body && body.syncStatus) {
        notifySyncStatus(body.syncStatus);
        return body.syncStatus;
      }
    } catch (_) {
      return null;
    }
    return null;
  }

  async function triggerSyncNow() {
    if (!desktopMode) return null;
    try {
      const res = await fetch("/api/sync/now", { method: "POST" });
      if (!res.ok) return null;
      const body = await res.json();
      if (body && body.syncStatus) {
        notifySyncStatus(body.syncStatus);
        return body.syncStatus;
      }
    } catch (_) {
      return null;
    }
    return null;
  }

  function getLastSyncStatus() {
    return lastSyncStatus;
  }

  function onSyncStatusChange(fn) {
    if (typeof fn === "function") syncListeners.add(fn);
    return () => syncListeners.delete(fn);
  }

  function isDesktopMode() {
    return desktopMode;
  }

  function getDesktopStoragePath() {
    return desktopStoragePath;
  }

  async function openDataFolder() {
    if (!desktopMode) return false;
    try {
      const res = await fetch("/api/open-data-folder", { method: "POST" });
      return res.ok;
    } catch (_) {
      return false;
    }
  }

  function logActivity(state, delta, dateKey) {
    const key = dateKey || getLocalDateKey(new Date());
    const amount = typeof delta === "number" && delta > 0 ? Math.floor(delta) : 1;
    state.activityLog[key] = (state.activityLog[key] || 0) + amount;
    return state.activityLog[key];
  }

  function buildExportPayload(state) {
    return JSON.stringify(
      {
        app: "SiliconTrack",
        version: SCHEMA_VERSION,
        exportedAt: new Date().toISOString(),
        data: state
      },
      null,
      2
    );
  }

  function parseImportPayload(rawText) {
    try {
      const parsed = JSON.parse(rawText);
      const candidate = parsed && parsed.data && typeof parsed.data === "object" ? parsed.data : parsed;
      if (!candidate || !Array.isArray(candidate.domains) || !Array.isArray(candidate.topics)) {
        return {
          ok: false,
          error: "File JSON không đúng định dạng SiliconTrack (thiếu danh sách domains hoặc topics)."
        };
      }
      if (candidate.domains.length === 0) {
        return {
          ok: false,
          error: "File JSON phải có ít nhất 1 lĩnh vực học tập."
        };
      }
      return {
        ok: true,
        state: normalizeState(candidate)
      };
    } catch (err) {
      return {
        ok: false,
        error: "Không thể đọc file JSON. Vui lòng kiểm tra lại cú pháp file sao lưu."
      };
    }
  }

  function generateId(prefix) {
    const slug = (prefix || "item")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 24);
    const rand = Math.random().toString(36).slice(2, 7);
    return `${slug || "item"}-${rand}`;
  }

  ST.Storage = {
    STORAGE_KEY,
    getLocalDateKey,
    formatDateVN,
    sanitizeUrl,
    createDefaultState,
    loadState,
    loadStateAsync,
    reloadFromDisk,
    saveState,
    isDesktopMode,
    getDesktopStoragePath,
    openDataFolder,
    fetchSyncStatus,
    triggerSyncNow,
    getLastSyncStatus,
    onSyncStatusChange,
    logActivity,
    buildExportPayload,
    parseImportPayload,
    generateId
  };
})(window);
