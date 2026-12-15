/* ==========================================================================
   SiliconTrack — Main Application Controller & UI Renderer
   ========================================================================== */

(function (global) {
  "use strict";

  const ST = (global.SiliconTrack = global.SiliconTrack || {});
  const RING_CIRCUMFERENCE = 2 * Math.PI * 46; // r = 46 -> ~289.03

  const DEFAULT_DOMAIN_IDS = new Set((ST.DEFAULT_DOMAINS || []).map((d) => d.id));

  const ui = {
    activeDomainId: "all",
    statusFilter: "all",
    levelFilter: "all",
    searchQuery: "",
    selectedTopicId: null,
    collapsedDomains: new Set(),
    confirmCallback: null,
    notesTimer: null,
    noteActivityLoggedForTopic: null,
    syncPollTimer: null,
    lastHandledRemoteSync: null
  };

  let state = null;

  // =========================================================================
  // HELPERS
  // =========================================================================
  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message, type) {
    const container = $("toastContainer");
    if (!container) return;
    const toast = document.createElement("div");
    toast.className = "toast" + (type ? ` toast-${type}` : "");
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      toast.style.transition = "opacity 0.2s ease, transform 0.2s ease";
      setTimeout(() => toast.remove(), 220);
    }, 2800);
  }

  function getDomainById(domainId) {
    return state.domains.find((d) => d.id === domainId) || null;
  }

  function getTopicById(topicId) {
    return state.topics.find((t) => t.id === topicId) || null;
  }

  function getFilteredTopics() {
    const q = ui.searchQuery.trim().toLowerCase();
    return state.topics.filter((t) => {
      if (ui.activeDomainId !== "all" && t.domainId !== ui.activeDomainId) return false;
      if (ui.statusFilter !== "all" && t.status !== ui.statusFilter) return false;
      if (ui.levelFilter !== "all" && t.level !== ui.levelFilter) return false;
      if (q) {
        const hay = [
          t.title,
          t.summary,
          t.notes,
          (t.keywords || []).join(" ")
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  // =========================================================================
  // THEME
  // =========================================================================
  function applyTheme(theme) {
    const mode = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", mode);
    const sun = $("iconSun");
    const moon = $("iconMoon");
    if (sun && moon) {
      if (mode === "dark") {
        sun.classList.remove("hidden");
        moon.classList.add("hidden");
      } else {
        sun.classList.add("hidden");
        moon.classList.remove("hidden");
      }
    }
  }

  // =========================================================================
  // RENDERING
  // =========================================================================
  function renderAll() {
    renderSidebar();
    renderDashboard();
    renderDomainBanner();
    renderTopics();
    if (ui.selectedTopicId) {
      const exists = getTopicById(ui.selectedTopicId);
      if (exists) {
        renderDrawerContent(exists);
      } else {
        closeDrawer();
      }
    }
  }

  function renderSidebar() {
    const nav = $("domainNav");
    const countBadge = $("sidebarDomainCount");
    if (!nav) return;

    if (countBadge) countBadge.textContent = String(state.domains.length);

    const total = state.topics.length;
    const totalDone = state.topics.filter((t) => t.status === "done").length;
    const totalPct = total > 0 ? Math.round((totalDone / total) * 100) : 0;

    let html = `
      <button type="button" class="domain-nav-item ${ui.activeDomainId === "all" ? "active" : ""}" data-domain="all" style="--item-accent: var(--accent-cyan)">
        <div class="domain-nav-row">
          <span class="domain-nav-label">
            <span class="domain-dot"></span>
            <span class="domain-nav-name">Tất cả lĩnh vực</span>
          </span>
          <span class="domain-nav-count">${totalDone}/${total}</span>
        </div>
        <div class="mini-bar-track">
          <div class="mini-bar-fill" style="width: ${totalPct}%"></div>
        </div>
      </button>
      <div class="sidebar-nav-divider"></div>
    `;

    state.domains.forEach((d) => {
      const domainTopics = state.topics.filter((t) => t.domainId === d.id);
      const done = domainTopics.filter((t) => t.status === "done").length;
      const pct = domainTopics.length > 0 ? Math.round((done / domainTopics.length) * 100) : 0;
      const active = ui.activeDomainId === d.id ? "active" : "";

      html += `
        <button type="button" class="domain-nav-item ${active}" data-domain="${escapeHtml(d.id)}" style="--item-accent: ${escapeHtml(d.color)}" title="${escapeHtml(d.name)}">
          <div class="domain-nav-row">
            <span class="domain-nav-label">
              <span class="domain-dot"></span>
              <span class="domain-nav-name">${escapeHtml(d.shortName || d.name)}</span>
            </span>
            <span class="domain-nav-count">${done}/${domainTopics.length}</span>
          </div>
          <div class="mini-bar-track">
            <div class="mini-bar-fill" style="width: ${pct}%"></div>
          </div>
        </button>
      `;
    });

    nav.innerHTML = html;
  }

  function renderDashboard() {
    const total = state.topics.length;
    const done = state.topics.filter((t) => t.status === "done").length;
    const inProgress = state.topics.filter((t) => t.status === "in_progress").length;
    const todo = total - done - inProgress;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;

    $("overallPercent").textContent = `${pct}%`;
    $("overallFraction").textContent = `${done} / ${total} môn`;
    $("statDone").textContent = String(done);
    $("statInProgress").textContent = String(inProgress);
    $("statTodo").textContent = String(todo);

    const ring = $("overallRingBar");
    if (ring) {
      const offset = RING_CIRCUMFERENCE * (1 - pct / 100);
      ring.style.strokeDasharray = `${RING_CIRCUMFERENCE.toFixed(2)}`;
      ring.style.strokeDashoffset = `${offset.toFixed(2)}`;
    }

    // Heatmap & Streak Stats
    const hmStats = ST.Heatmap.computeStats(state.activityLog);
    $("statCurrentStreak").textContent = String(hmStats.currentStreak);
    $("statLongestStreak").textContent = String(hmStats.longestStreak);
    $("statActiveDays").textContent = String(hmStats.activeDays);

    ST.Heatmap.renderHeatmap($("heatmapContainer"), state.activityLog, { weeks: 26 });
  }

  function renderDomainBanner() {
    const banner = $("domainBanner");
    const collapseBtn = $("btnToggleCollapseAll");
    if (!banner) return;

    if (ui.activeDomainId === "all") {
      banner.classList.add("hidden");
      if (collapseBtn) collapseBtn.classList.remove("hidden");
      return;
    }

    const domain = getDomainById(ui.activeDomainId);
    if (!domain) {
      ui.activeDomainId = "all";
      banner.classList.add("hidden");
      return;
    }

    if (collapseBtn) collapseBtn.classList.add("hidden");
    banner.classList.remove("hidden");

    const topics = state.topics.filter((t) => t.domainId === domain.id);
    const done = topics.filter((t) => t.status === "done").length;
    const pct = topics.length > 0 ? Math.round((done / topics.length) * 100) : 0;

    $("bannerDot").style.background = domain.color;
    $("bannerTitle").textContent = domain.name;
    $("bannerDesc").textContent = domain.description || "Lĩnh vực học tập tùy chỉnh của bạn.";
    $("bannerRatio").textContent = `${done} / ${topics.length} (${pct}%)`;
    $("bannerBar").style.width = `${pct}%`;

    const delBtn = $("btnDeleteDomain");
    if (delBtn) {
      if (!DEFAULT_DOMAIN_IDS.has(domain.id) && state.domains.length > 1) {
        delBtn.classList.remove("hidden");
      } else {
        delBtn.classList.add("hidden");
      }
    }
  }

  function renderTopicRowHtml(topic) {
    const levelInfo = ST.LEVEL_META[topic.level] || ST.LEVEL_META.core;
    const statusInfo = ST.STATUS_META[topic.status] || ST.STATUS_META.todo;
    const isDone = topic.status === "done";
    const isInProgress = topic.status === "in_progress";
    const isSelected = ui.selectedTopicId === topic.id;

    const hasNotes = Boolean(topic.notes && topic.notes.trim().length > 0);
    const linkCount = (topic.links || []).length;

    let indicators = "";
    if (hasNotes) {
      indicators += `
        <span class="indicator-chip" title="Có ghi chú cá nhân">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
          Note
        </span>`;
    }
    if (linkCount > 0) {
      indicators += `
        <span class="indicator-chip" title="${linkCount} tài liệu cá nhân">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
          ${linkCount}
        </span>`;
    }

    const checkIcon = isDone
      ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`
      : isInProgress
        ? `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="4"/></svg>`
        : "";

    const rowClasses = [
      "topic-row",
      isDone ? "is-done" : "",
      isInProgress ? "is-in-progress" : "",
      isSelected ? "selected" : ""
    ]
      .filter(Boolean)
      .join(" ");

    return `
      <div class="${rowClasses}" data-topic-id="${escapeHtml(topic.id)}" role="button" tabindex="0">
        <button type="button" class="topic-check" data-action="toggle-done" data-topic-id="${escapeHtml(topic.id)}" aria-label="Đánh dấu hoàn thành ${escapeHtml(topic.title)}" title="${isDone ? "Bỏ đánh dấu hoàn thành" : "Tick hoàn thành"}">
          ${checkIcon}
        </button>

        <div class="topic-main">
          <div class="topic-title-line">
            <span class="topic-title">${escapeHtml(topic.title)}</span>
          </div>
          ${indicators ? `<div class="topic-indicators">${indicators}</div>` : ""}
        </div>

        <div class="topic-right">
          <span class="level-badge level-${escapeHtml(topic.level)}">${escapeHtml(levelInfo.label)}</span>
          <button type="button" class="status-pill-btn status-${escapeHtml(topic.status)}" data-action="cycle-status" data-topic-id="${escapeHtml(topic.id)}" title="Bấm để chuyển nhanh trạng thái">
            ${escapeHtml(statusInfo.label)}
          </button>
        </div>
      </div>
    `;
  }

  function renderTopics() {
    const container = $("topicsContainer");
    const resultCount = $("resultCount");
    if (!container) return;

    const filtered = getFilteredTopics();
    if (resultCount) {
      resultCount.textContent = `${filtered.length} môn`;
    }

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>Không tìm thấy môn học nào phù hợp</h3>
          <p>Thử đổi bộ lọc trạng thái, cấp độ, xóa từ khóa tìm kiếm hoặc thêm một môn học mới.</p>
          <button type="button" class="btn btn-secondary btn-sm" id="btnResetFiltersEmpty">Đặt lại bộ lọc</button>
        </div>
      `;
      const resetEmpty = $("btnResetFiltersEmpty");
      if (resetEmpty) {
        resetEmpty.addEventListener("click", () => {
          ui.statusFilter = "all";
          ui.levelFilter = "all";
          ui.searchQuery = "";
          $("searchInput").value = "";
          $("btnClearSearch").classList.add("hidden");
          $("levelFilter").value = "all";
          syncFilterTabs();
          renderTopics();
        });
      }
      return;
    }

    // Flat list inside a single domain card when filtered to one domain
    if (ui.activeDomainId !== "all") {
      container.innerHTML = `
        <div class="domain-group">
          <div class="domain-group-list">
            ${filtered.map(renderTopicRowHtml).join("")}
          </div>
        </div>
      `;
      return;
    }

    // Grouped by Domain when viewing All Domains
    let html = "";
    const hasSearchOrFilter =
      ui.searchQuery.trim() !== "" || ui.statusFilter !== "all" || ui.levelFilter !== "all";

    state.domains.forEach((domain) => {
      const domainFiltered = filtered.filter((t) => t.domainId === domain.id);
      if (domainFiltered.length === 0) return;

      const allInDomain = state.topics.filter((t) => t.domainId === domain.id);
      const doneInDomain = allInDomain.filter((t) => t.status === "done").length;
      const pct = allInDomain.length > 0 ? Math.round((doneInDomain / allInDomain.length) * 100) : 0;
      const collapsed = !hasSearchOrFilter && ui.collapsedDomains.has(domain.id);

      html += `
        <div class="domain-group ${collapsed ? "collapsed" : ""}" data-group-domain="${escapeHtml(domain.id)}">
          <button type="button" class="domain-group-header" data-action="toggle-group" data-domain-id="${escapeHtml(domain.id)}">
            <div class="domain-group-left">
              <svg class="chevron-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="6 9 12 15 18 9"/>
              </svg>
              <span class="domain-dot" style="background: ${escapeHtml(domain.color)}"></span>
              <span class="domain-group-title">${escapeHtml(domain.name)}</span>
            </div>
            <div class="domain-group-right">
              <div class="group-progress-bar">
                <div class="group-progress-fill" style="width: ${pct}%; background: ${escapeHtml(domain.color)}"></div>
              </div>
              <span class="mono-muted">${doneInDomain}/${allInDomain.length}</span>
            </div>
          </button>
          <div class="domain-group-list">
            ${domainFiltered.map(renderTopicRowHtml).join("")}
          </div>
        </div>
      `;
    });

    container.innerHTML = html;
    updateCollapseAllButtonLabel();
  }

  function updateCollapseAllButtonLabel() {
    const btn = $("btnToggleCollapseAll");
    if (!btn) return;
    const allCollapsed =
      state.domains.length > 0 && state.domains.every((d) => ui.collapsedDomains.has(d.id));
    btn.textContent = allCollapsed ? "Mở rộng tất cả" : "Thu gọn tất cả";
  }

  function syncFilterTabs() {
    document.querySelectorAll(".filter-tab").forEach((tab) => {
      const isActive = tab.dataset.status === ui.statusFilter;
      tab.classList.toggle("active", isActive);
      tab.setAttribute("aria-selected", isActive ? "true" : "false");
    });
  }

  // =========================================================================
  // DETAIL DRAWER
  // =========================================================================
  function openDrawer(topicId) {
    const topic = getTopicById(topicId);
    if (!topic) return;
    ui.selectedTopicId = topic.id;
    ui.noteActivityLoggedForTopic = null;
    renderDrawerContent(topic);

    $("drawerBackdrop").classList.remove("hidden");
    $("detailDrawer").classList.add("open");
    $("detailDrawer").setAttribute("aria-hidden", "false");

    // Highlight active row
    document.querySelectorAll(".topic-row.selected").forEach((r) => r.classList.remove("selected"));
    const row = document.querySelector(`.topic-row[data-topic-id="${CSS.escape(topic.id)}"]`);
    if (row) row.classList.add("selected");
  }

  function closeDrawer() {
    ui.selectedTopicId = null;
    $("detailDrawer").classList.remove("open");
    $("detailDrawer").setAttribute("aria-hidden", "true");
    $("drawerBackdrop").classList.add("hidden");
    document.querySelectorAll(".topic-row.selected").forEach((r) => r.classList.remove("selected"));
  }

  function renderDrawerContent(topic) {
    const domain = getDomainById(topic.domainId);
    const levelInfo = ST.LEVEL_META[topic.level] || ST.LEVEL_META.core;

    const pill = $("drawerDomainPill");
    pill.innerHTML = `
      <span class="domain-dot" style="background: ${escapeHtml(domain ? domain.color : "#22d3ee")}"></span>
      <span>${escapeHtml(domain ? domain.shortName || domain.name : "Khác")}</span>
    `;

    const levelBadge = $("drawerLevelBadge");
    levelBadge.className = `level-badge level-${topic.level}`;
    levelBadge.textContent = levelInfo.label;

    const ts = $("drawerTimestamp");
    if (topic.completedAt) {
      ts.textContent = `Hoàn thành: ${ST.Storage.formatDateVN(topic.completedAt)}`;
    } else if (topic.updatedAt) {
      ts.textContent = `Cập nhật: ${ST.Storage.formatDateVN(topic.updatedAt)}`;
    } else {
      ts.textContent = "Chưa bắt đầu";
    }

    $("drawerTitle").textContent = topic.title;
    $("drawerSummary").textContent =
      topic.summary || "Chưa có mô tả cho môn học này. Bạn có thể bấm nút Sửa để bổ sung.";

    // Segmented status buttons
    document.querySelectorAll("#drawerStatusGroup .seg-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.status === topic.status);
    });

    // Keywords
    const kwSection = $("drawerKeywordsSection");
    const kwList = $("drawerKeywords");
    if (topic.keywords && topic.keywords.length > 0) {
      kwSection.classList.remove("hidden");
      kwList.innerHTML = topic.keywords
        .map(
          (kw) =>
            `<button type="button" class="keyword-chip" data-keyword="${escapeHtml(kw)}" title="Bấm để lọc theo từ khóa này">${escapeHtml(kw)}</button>`
        )
        .join("");
    } else {
      kwSection.classList.add("hidden");
      kwList.innerHTML = "";
    }

    // Curated Recommended Videos & Courses
    const vidSection = $("drawerVideosSection");
    const vidList = $("drawerVideosList");
    const videos = Array.isArray(topic.recommendedVideos) ? topic.recommendedVideos : [];
    if (videos.length > 0) {
      vidSection.classList.remove("hidden");
      vidList.innerHTML = videos
        .map((v) => {
          const langClass = v.lang === "VI" ? "lang-vi" : "lang-en";
          const langLabel = v.lang === "VI" ? "VI" : "EN";
          return `
            <a class="video-rec-card" href="${escapeHtml(v.url)}" target="_blank" rel="noopener noreferrer" title="Mở video / khóa học trong tab mới">
              <span class="video-play-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>
              </span>
              <span class="video-rec-info">
                <span class="video-rec-title">${escapeHtml(v.title)}</span>
                <span class="video-rec-meta">
                  <span class="lang-badge ${langClass}">${langLabel}</span>
                  ${v.channel ? `<span class="video-rec-channel">${escapeHtml(v.channel)}</span>` : ""}
                  ${v.meta ? `<span class="video-rec-stats">· ${escapeHtml(v.meta)}</span>` : ""}
                </span>
              </span>
            </a>
          `;
        })
        .join("");
    } else {
      vidSection.classList.add("hidden");
      vidList.innerHTML = "";
    }

    // Notes (avoid overwriting textarea if user is actively typing in same topic)
    const notesEl = $("drawerNotes");
    if (document.activeElement !== notesEl || notesEl.dataset.topicId !== topic.id) {
      notesEl.value = topic.notes || "";
      notesEl.dataset.topicId = topic.id;
    }
    $("notesSaveIndicator").textContent = "Tự động lưu";

    // Personal Resource Links
    renderDrawerLinks(topic);
  }

  function renderDrawerLinks(topic) {
    const list = $("drawerLinksList");
    if (!topic.links || topic.links.length === 0) {
      list.innerHTML = `<li class="links-empty">Chưa có link tài liệu cá nhân. Thêm datasheet, sách hoặc bài viết bên dưới.</li>`;
      return;
    }
    list.innerHTML = topic.links
      .map(
        (link, idx) => `
        <li class="link-item">
          <a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(link.url)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            <span>${escapeHtml(link.title)}</span>
          </a>
          <button type="button" class="link-remove-btn" data-action="remove-link" data-link-index="${idx}" title="Xóa link này" aria-label="Xóa link">&times;</button>
        </li>
      `
      )
      .join("");
  }

  // =========================================================================
  // STATE MUTATIONS
  // =========================================================================
  function setTopicStatus(topicId, newStatus) {
    const topic = getTopicById(topicId);
    if (!topic || topic.status === newStatus) return;

    const prevStatus = topic.status;
    const todayKey = ST.Storage.getLocalDateKey(new Date());

    topic.status = newStatus;
    topic.updatedAt = todayKey;
    if (newStatus === "done") {
      topic.completedAt = todayKey;
      ST.Storage.logActivity(state, 2, todayKey);
      showToast(`Đã hoàn thành: ${topic.title}`, "success");
    } else {
      if (prevStatus === "done") topic.completedAt = null;
      if (newStatus === "in_progress") {
        ST.Storage.logActivity(state, 1, todayKey);
      }
    }

    ST.Storage.saveState(state);
    renderAll();
  }

  function toggleTopicDone(topicId) {
    const topic = getTopicById(topicId);
    if (!topic) return;
    const next = topic.status === "done" ? "todo" : "done";
    setTopicStatus(topicId, next);
  }

  function cycleTopicStatus(topicId) {
    const topic = getTopicById(topicId);
    if (!topic) return;
    const next = (ST.STATUS_META[topic.status] || ST.STATUS_META.todo).next;
    setTopicStatus(topicId, next);
  }

  // =========================================================================
  // MODALS (TOPIC, DOMAIN, CONFIRM)
  // =========================================================================
  function openModal(backdropId) {
    const el = $(backdropId);
    if (el) el.classList.remove("hidden");
  }

  function closeModal(backdropId) {
    const el = $(backdropId);
    if (el) el.classList.add("hidden");
  }

  function openTopicModal(editTopic) {
    const domainSelect = $("topicDomainInput");
    domainSelect.innerHTML = state.domains
      .map((d) => `<option value="${escapeHtml(d.id)}">${escapeHtml(d.name)}</option>`)
      .join("");

    if (editTopic) {
      $("topicModalTitle").textContent = "Chỉnh sửa môn học";
      $("topicSubmitBtn").textContent = "Cập nhật";
      $("topicFormId").value = editTopic.id;
      $("topicTitleInput").value = editTopic.title;
      domainSelect.value = editTopic.domainId;
      $("topicLevelInput").value = editTopic.level;
      $("topicSummaryInput").value = editTopic.summary || "";
      $("topicKeywordsInput").value = (editTopic.keywords || []).join(", ");
    } else {
      $("topicModalTitle").textContent = "Thêm môn học mới";
      $("topicSubmitBtn").textContent = "Lưu môn học";
      $("topicFormId").value = "";
      $("topicTitleInput").value = "";
      domainSelect.value =
        ui.activeDomainId !== "all" ? ui.activeDomainId : (state.domains[0] && state.domains[0].id) || "";
      $("topicLevelInput").value = "core";
      $("topicSummaryInput").value = "";
      $("topicKeywordsInput").value = "";
    }

    openModal("topicModalBackdrop");
    setTimeout(() => $("topicTitleInput").focus(), 30);
  }

  function openDomainModal() {
    $("domainNameInput").value = "";
    $("domainShortInput").value = "";
    $("domainDescInput").value = "";
    $("domainColorInput").value = "#22d3ee";
    document.querySelectorAll("#domainColorPicker .swatch").forEach((s, idx) => {
      s.classList.toggle("selected", idx === 0);
    });
    openModal("domainModalBackdrop");
    setTimeout(() => $("domainNameInput").focus(), 30);
  }

  function openConfirm(title, message, okLabel, callback) {
    $("confirmTitle").textContent = title;
    $("confirmMessage").textContent = message;
    $("confirmOkBtn").textContent = okLabel || "Xác nhận";
    ui.confirmCallback = callback;
    openModal("confirmModalBackdrop");
  }

  // =========================================================================
  // EVENT BINDINGS
  // =========================================================================
  function bindEvents() {
    // Brand click -> reset to All domains
    $("brandResetFilter").addEventListener("click", (e) => {
      e.preventDefault();
      ui.activeDomainId = "all";
      renderAll();
    });

    // Mobile sidebar drawer
    const openMobileSidebar = () => {
      $("sidebar").classList.add("open");
      $("sidebarBackdrop").classList.remove("hidden");
    };
    const closeMobileSidebar = () => {
      $("sidebar").classList.remove("open");
      $("sidebarBackdrop").classList.add("hidden");
    };
    $("btnMobileSidebar").addEventListener("click", openMobileSidebar);
    $("sidebarBackdrop").addEventListener("click", closeMobileSidebar);

    // Sidebar domain navigation (delegated)
    $("domainNav").addEventListener("click", (e) => {
      const btn = e.target.closest(".domain-nav-item");
      if (!btn) return;
      ui.activeDomainId = btn.dataset.domain || "all";
      closeMobileSidebar();
      renderAll();
    });

    // Search input
    const searchInput = $("searchInput");
    const clearSearchBtn = $("btnClearSearch");
    searchInput.addEventListener("input", () => {
      ui.searchQuery = searchInput.value;
      clearSearchBtn.classList.toggle("hidden", !ui.searchQuery);
      renderTopics();
    });
    clearSearchBtn.addEventListener("click", () => {
      ui.searchQuery = "";
      searchInput.value = "";
      clearSearchBtn.classList.add("hidden");
      renderTopics();
      searchInput.focus();
    });

    // Status filter tabs
    document.querySelectorAll(".filter-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        ui.statusFilter = tab.dataset.status || "all";
        syncFilterTabs();
        renderTopics();
      });
    });

    // Level filter select
    $("levelFilter").addEventListener("change", (e) => {
      ui.levelFilter = e.target.value;
      renderTopics();
    });

    // Collapse/Expand all domain groups
    $("btnToggleCollapseAll").addEventListener("click", () => {
      const allCollapsed =
        state.domains.length > 0 && state.domains.every((d) => ui.collapsedDomains.has(d.id));
      if (allCollapsed) {
        ui.collapsedDomains.clear();
      } else {
        state.domains.forEach((d) => ui.collapsedDomains.add(d.id));
      }
      renderTopics();
    });

    // Topic list delegated interactions
    $("topicsContainer").addEventListener("click", (e) => {
      const groupBtn = e.target.closest('[data-action="toggle-group"]');
      if (groupBtn) {
        const dId = groupBtn.dataset.domainId;
        if (ui.collapsedDomains.has(dId)) {
          ui.collapsedDomains.delete(dId);
        } else {
          ui.collapsedDomains.add(dId);
        }
        renderTopics();
        return;
      }

      const checkBtn = e.target.closest('[data-action="toggle-done"]');
      if (checkBtn) {
        e.stopPropagation();
        toggleTopicDone(checkBtn.dataset.topicId);
        return;
      }

      const statusBtn = e.target.closest('[data-action="cycle-status"]');
      if (statusBtn) {
        e.stopPropagation();
        cycleTopicStatus(statusBtn.dataset.topicId);
        return;
      }

      const row = e.target.closest(".topic-row");
      if (row) {
        openDrawer(row.dataset.topicId);
      }
    });

    // Keyboard activation on topic rows
    $("topicsContainer").addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const row = e.target.closest(".topic-row");
        if (row && e.target === row) {
          e.preventDefault();
          openDrawer(row.dataset.topicId);
        }
      }
    });

    // Heatmap Check-in button
    $("btnCheckIn").addEventListener("click", () => {
      const count = ST.Storage.logActivity(state, 1);
      ST.Storage.saveState(state);
      renderDashboard();
      showToast(`Đã Check-in hôm nay! (${count} hoạt động trong ngày)`, "success");
    });

    // Theme toggle
    $("btnThemeToggle").addEventListener("click", () => {
      state.settings.theme = state.settings.theme === "dark" ? "light" : "dark";
      applyTheme(state.settings.theme);
      ST.Storage.saveState(state);
    });

    // Export JSON
    $("btnExport").addEventListener("click", () => {
      const payload = ST.Storage.buildExportPayload(state);
      const blob = new Blob([payload], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `silicontrack-backup-${ST.Storage.getLocalDateKey(new Date())}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast("Đã tải file sao lưu JSON!", "success");
    });

    // Import JSON
    const fileInput = $("importFileInput");
    $("btnImport").addEventListener("click", () => {
      fileInput.value = "";
      fileInput.click();
    });
    fileInput.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const res = ST.Storage.parseImportPayload(String(reader.result || ""));
        if (!res.ok) {
          showToast(res.error, "error");
          return;
        }
        openConfirm(
          "Khôi phục từ file JSON?",
          `File chứa ${res.state.domains.length} lĩnh vực và ${res.state.topics.length} môn học. Dữ liệu hiện tại trên trình duyệt sẽ được thay thế.`,
          "Khôi phục",
          () => {
            state = res.state;
            ui.activeDomainId = "all";
            closeDrawer();
            applyTheme(state.settings.theme);
            ST.Storage.saveState(state);
            renderAll();
            showToast("Đã khôi phục dữ liệu thành công!", "success");
          }
        );
      };
      reader.readAsText(file, "utf-8");
    });

    // Reset default
    $("btnReset").addEventListener("click", () => {
      openConfirm(
        "Khôi phục dữ liệu mặc định?",
        "Toàn bộ tiến độ tick, ghi chú, link cá nhân và lịch sử Heatmap sẽ bị xóa về bộ 9 lĩnh vực & 50 môn học ban đầu. Hãy Export JSON trước nếu bạn muốn giữ bản sao lưu.",
        "Reset tất cả",
        () => {
          state = ST.Storage.createDefaultState(state.settings.theme);
          ui.activeDomainId = "all";
          ui.statusFilter = "all";
          ui.levelFilter = "all";
          ui.searchQuery = "";
          $("searchInput").value = "";
          $("btnClearSearch").classList.add("hidden");
          $("levelFilter").value = "all";
          syncFilterTabs();
          closeDrawer();
          ST.Storage.saveState(state);
          renderAll();
          showToast("Đã đặt lại toàn bộ lộ trình về mặc định.");
        }
      );
    });

    // Detail Drawer controls
    $("btnDrawerClose").addEventListener("click", closeDrawer);
    $("drawerBackdrop").addEventListener("click", closeDrawer);

    $("drawerStatusGroup").addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn || !ui.selectedTopicId) return;
      setTopicStatus(ui.selectedTopicId, btn.dataset.status);
    });

    $("drawerKeywords").addEventListener("click", (e) => {
      const chip = e.target.closest(".keyword-chip");
      if (!chip) return;
      const kw = chip.dataset.keyword || "";
      searchInput.value = kw;
      ui.searchQuery = kw;
      clearSearchBtn.classList.remove("hidden");
      ui.activeDomainId = "all";
      closeDrawer();
      renderAll();
      showToast(`Đang lọc theo từ khóa: ${kw}`);
    });

    // Notes auto-save with debounce
    $("drawerNotes").addEventListener("input", (e) => {
      if (!ui.selectedTopicId) return;
      const topic = getTopicById(ui.selectedTopicId);
      if (!topic) return;
      $("notesSaveIndicator").textContent = "Đang lưu...";
      clearTimeout(ui.notesTimer);
      ui.notesTimer = setTimeout(() => {
        topic.notes = e.target.value;
        topic.updatedAt = ST.Storage.getLocalDateKey(new Date());
        if (ui.noteActivityLoggedForTopic !== topic.id && topic.notes.trim().length > 0) {
          ST.Storage.logActivity(state, 1);
          ui.noteActivityLoggedForTopic = topic.id;
        }
        ST.Storage.saveState(state);
        $("notesSaveIndicator").textContent = "Đã lưu ✓";
        renderDashboard();
        renderTopics();
      }, 450);
    });

    // Add personal link
    $("addLinkForm").addEventListener("submit", (e) => {
      e.preventDefault();
      if (!ui.selectedTopicId) return;
      const topic = getTopicById(ui.selectedTopicId);
      if (!topic) return;

      const rawUrl = $("linkUrlInput").value.trim();
      const cleanUrl = ST.Storage.sanitizeUrl(rawUrl);
      if (!cleanUrl) {
        showToast("Link không hợp lệ. Vui lòng nhập URL bắt đầu bằng https://...", "error");
        return;
      }
      const title = $("linkTitleInput").value.trim() || cleanUrl;
      topic.links = topic.links || [];
      topic.links.push({ title, url: cleanUrl });
      topic.updatedAt = ST.Storage.getLocalDateKey(new Date());

      $("linkTitleInput").value = "";
      $("linkUrlInput").value = "";
      ST.Storage.saveState(state);
      renderDrawerLinks(topic);
      renderTopics();
      showToast("Đã thêm link tài liệu!", "success");
    });

    // Remove personal link
    $("drawerLinksList").addEventListener("click", (e) => {
      const btn = e.target.closest('[data-action="remove-link"]');
      if (!btn || !ui.selectedTopicId) return;
      const topic = getTopicById(ui.selectedTopicId);
      if (!topic || !Array.isArray(topic.links)) return;
      const idx = Number(btn.dataset.linkIndex);
      if (Number.isInteger(idx) && idx >= 0 && idx < topic.links.length) {
        topic.links.splice(idx, 1);
        ST.Storage.saveState(state);
        renderDrawerLinks(topic);
        renderTopics();
      }
    });

    // Edit & Delete Topic from Drawer
    $("btnDrawerEdit").addEventListener("click", () => {
      const topic = getTopicById(ui.selectedTopicId);
      if (topic) openTopicModal(topic);
    });

    $("btnDrawerDelete").addEventListener("click", () => {
      const topic = getTopicById(ui.selectedTopicId);
      if (!topic) return;
      openConfirm(
        "Xóa môn học?",
        `Bạn có chắc muốn xóa môn "${topic.title}" khỏi lộ trình không?`,
        "Xóa môn",
        () => {
          state.topics = state.topics.filter((t) => t.id !== topic.id);
          ST.Storage.saveState(state);
          closeDrawer();
          renderAll();
          showToast("Đã xóa môn học.");
        }
      );
    });

    // Add Topic button & form submit
    $("btnAddTopic").addEventListener("click", () => openTopicModal(null));

    $("topicForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const editId = $("topicFormId").value.trim();
      const title = $("topicTitleInput").value.trim();
      const domainId = $("topicDomainInput").value;
      const level = $("topicLevelInput").value;
      const summary = $("topicSummaryInput").value.trim();
      const keywords = $("topicKeywordsInput")
        .value.split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      if (!title) return;

      if (editId) {
        const topic = getTopicById(editId);
        if (topic) {
          topic.title = title;
          topic.domainId = domainId;
          topic.level = level;
          topic.summary = summary;
          topic.keywords = keywords;
          topic.updatedAt = ST.Storage.getLocalDateKey(new Date());
          ST.Storage.saveState(state);
          closeModal("topicModalBackdrop");
          renderAll();
          showToast("Đã cập nhật môn học!", "success");
        }
      } else {
        const newTopic = {
          id: ST.Storage.generateId(title),
          domainId,
          title,
          level,
          status: "todo",
          summary,
          keywords,
          recommendedVideos: [],
          notes: "",
          links: [],
          updatedAt: ST.Storage.getLocalDateKey(new Date()),
          completedAt: null
        };
        state.topics.push(newTopic);
        ST.Storage.saveState(state);
        closeModal("topicModalBackdrop");
        renderAll();
        showToast("Đã thêm môn học mới!", "success");
      }
    });

    // Add Domain button, color picker & form submit
    $("btnAddDomain").addEventListener("click", openDomainModal);

    // Open local data folder button (Desktop mode)
    const storagePill = $("btnStorageStatus");
    if (storagePill) {
      storagePill.addEventListener("click", async () => {
        const ok = await ST.Storage.openDataFolder();
        if (ok) {
          showToast("Đã mở thư mục dữ liệu trong Explorer!");
        }
      });
    }

    // Git Auto-Sync toggle & manual Sync Now button (Desktop mode)
    const autoSyncToggle = $("toggleAutoGitSync");
    if (autoSyncToggle) {
      autoSyncToggle.addEventListener("change", () => {
        state.settings.autoGitSync = autoSyncToggle.checked;
        ST.Storage.saveState(state);
        showToast(
          autoSyncToggle.checked
            ? "Đã bật Auto Git Sync (tự động pull/push GitHub)."
            : "Đã tắt Auto Git Sync (chỉ lưu cục bộ).",
          autoSyncToggle.checked ? "success" : ""
        );
      });
    }

    const syncNowBtn = $("btnSyncNow");
    if (syncNowBtn) {
      syncNowBtn.addEventListener("click", async () => {
        const res = await ST.Storage.triggerSyncNow();
        if (res) {
          updateGitSyncUI(res);
          ensureSyncPolling(res);
        }
      });
    }

    $("domainColorPicker").addEventListener("click", (e) => {
      const swatch = e.target.closest(".swatch");
      if (!swatch) return;
      document.querySelectorAll("#domainColorPicker .swatch").forEach((s) => s.classList.remove("selected"));
      swatch.classList.add("selected");
      $("domainColorInput").value = swatch.dataset.color || "#22d3ee";
    });

    $("domainForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("domainNameInput").value.trim();
      if (!name) return;
      const shortName = $("domainShortInput").value.trim() || name;
      const description = $("domainDescInput").value.trim();
      const color = $("domainColorInput").value || "#22d3ee";

      const newDomain = {
        id: ST.Storage.generateId(shortName),
        name,
        shortName,
        icon: "layers",
        color,
        description
      };
      state.domains.push(newDomain);
      ui.activeDomainId = newDomain.id;
      ST.Storage.saveState(state);
      closeModal("domainModalBackdrop");
      closeMobileSidebar();
      renderAll();
      showToast(`Đã tạo lĩnh vực "${shortName}"!`, "success");
    });

    // Delete Custom Domain
    $("btnDeleteDomain").addEventListener("click", () => {
      const domain = getDomainById(ui.activeDomainId);
      if (!domain) return;
      const count = state.topics.filter((t) => t.domainId === domain.id).length;
      openConfirm(
        "Xóa lĩnh vực tùy chỉnh?",
        `Xóa lĩnh vực "${domain.name}" sẽ xóa kèm ${count} môn học bên trong. Bạn chắc chắn chứ?`,
        "Xóa lĩnh vực",
        () => {
          state.domains = state.domains.filter((d) => d.id !== domain.id);
          state.topics = state.topics.filter((t) => t.domainId !== domain.id);
          ui.activeDomainId = "all";
          closeDrawer();
          ST.Storage.saveState(state);
          renderAll();
          showToast("Đã xóa lĩnh vực.");
        }
      );
    });

    // Confirm modal OK
    $("confirmOkBtn").addEventListener("click", () => {
      const cb = ui.confirmCallback;
      ui.confirmCallback = null;
      closeModal("confirmModalBackdrop");
      if (typeof cb === "function") cb();
    });

    // Modal close buttons & backdrop clicks
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
    });
    document.querySelectorAll(".modal-backdrop").forEach((bd) => {
      bd.addEventListener("click", (e) => {
        if (e.target === bd) bd.classList.add("hidden");
      });
    });

    // Heatmap floating tooltip
    const tooltip = $("hmTooltip");
    $("heatmapContainer").addEventListener("mouseover", (e) => {
      const cell = e.target.closest(".hm-cell[data-tip]");
      if (!cell) return;
      tooltip.textContent = cell.dataset.tip;
      tooltip.classList.remove("hidden");
      const rect = cell.getBoundingClientRect();
      const tipRect = tooltip.getBoundingClientRect();
      let left = rect.left + rect.width / 2 - tipRect.width / 2;
      let top = rect.top - tipRect.height - 8;
      left = Math.max(8, Math.min(left, window.innerWidth - tipRect.width - 8));
      if (top < 8) top = rect.bottom + 8;
      tooltip.style.left = `${left}px`;
      tooltip.style.top = `${top}px`;
    });

    $("heatmapContainer").addEventListener("mouseout", (e) => {
      const cell = e.target.closest(".hm-cell[data-tip]");
      if (cell) tooltip.classList.add("hidden");
    });

    // Global keyboard shortcuts (Ctrl+K / '/' to focus search, Esc to close overlays)
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInput.focus();
        searchInput.select();
        return;
      }

      const isTyping =
        document.activeElement &&
        ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName);

      if (e.key === "/" && !isTyping) {
        e.preventDefault();
        searchInput.focus();
        return;
      }

      if (e.key === "Escape") {
        let closedModal = false;
        document.querySelectorAll(".modal-backdrop").forEach((bd) => {
          if (!bd.classList.contains("hidden")) {
            bd.classList.add("hidden");
            closedModal = true;
          }
        });
        if (!closedModal && ui.selectedTopicId) {
          closeDrawer();
        }
      }
    });
  }

  // =========================================================================
  // GIT AUTO-SYNC UI & SMART POLLING (DESKTOP MODE)
  // =========================================================================
  function isBusySyncState(s) {
    return s === "pulling" || s === "pushing" || s === "pending";
  }

  function updateGitSyncUI(syncStatus) {
    const card = $("gitSyncCard");
    if (!card || !syncStatus || !syncStatus.available) return;

    card.classList.remove("hidden");
    const dot = $("gitSyncDot");
    const text = $("gitSyncText");
    const wrap = $("gitSyncStatusWrap");
    const syncBtn = $("btnSyncNow");
    const toggle = $("toggleAutoGitSync");

    const st = syncStatus.state || "idle";
    if (dot) dot.className = `sync-dot sync-${st}`;
    if (syncBtn) syncBtn.classList.toggle("spinning", st === "pulling" || st === "pushing");
    if (toggle && typeof syncStatus.enabled === "boolean") {
      toggle.checked = syncStatus.enabled;
    }

    let label = syncStatus.message || "Sẵn sàng đồng bộ";
    if (st === "synced" && syncStatus.lastSyncAt) {
      label = `Đã đồng bộ · ${syncStatus.lastSyncAt}`;
    } else if (st === "pulling") {
      label = "Đang git pull...";
    } else if (st === "pushing") {
      label = "Đang git push...";
    } else if (st === "pending") {
      label = "Chờ git push...";
    } else if (st === "paused") {
      label = "Auto Sync đang tắt";
    } else if (st === "offline" || st === "error") {
      label = "Chưa đồng bộ (Offline)";
    }

    if (text) text.textContent = label;
    if (wrap) {
      wrap.title = `${syncStatus.message || label} (nhánh: ${syncStatus.branch || "main"})`;
    }
  }

  function stopSyncPolling() {
    if (ui.syncPollTimer) {
      clearInterval(ui.syncPollTimer);
      ui.syncPollTimer = null;
    }
  }

  function ensureSyncPolling(syncStatus) {
    if (!ST.Storage.isDesktopMode() || !syncStatus || !syncStatus.available) return;
    if (!isBusySyncState(syncStatus.state)) {
      stopSyncPolling();
      return;
    }
    if (ui.syncPollTimer) return;

    ui.syncPollTimer = setInterval(async () => {
      const latest = await ST.Storage.fetchSyncStatus();
      if (!latest) return;
      updateGitSyncUI(latest);

      if (!isBusySyncState(latest.state)) {
        stopSyncPolling();
        if (latest.updatedFromRemote) {
          const syncKey = `${latest.lastSyncAt}-${latest.message}`;
          if (ui.lastHandledRemoteSync !== syncKey) {
            ui.lastHandledRemoteSync = syncKey;
            const fresh = await ST.Storage.reloadFromDisk();
            if (fresh) {
              state = fresh;
              applyTheme(state.settings.theme);
              renderAll();
              showToast("Đã đồng bộ dữ liệu mới từ GitHub!", "success");
            }
          }
        }
      }
    }, 1200);
  }

  // =========================================================================
  // BOOTSTRAP
  // =========================================================================
  async function init() {
    state = await ST.Storage.loadStateAsync();
    applyTheme(state.settings.theme);

    const storagePill = $("btnStorageStatus");
    const storageText = $("storageStatusText");
    if (storagePill && ST.Storage.isDesktopMode()) {
      storagePill.classList.remove("hidden");
      const fullPath = ST.Storage.getDesktopStoragePath();
      storagePill.title = `Đang lưu tự động tại: ${fullPath} (Bấm để mở thư mục)`;
      if (storageText) {
        storageText.textContent = "Local: data/progress.json";
      }

      ST.Storage.onSyncStatusChange((syncStatus) => {
        updateGitSyncUI(syncStatus);
        ensureSyncPolling(syncStatus);
      });

      const initialSync = ST.Storage.getLastSyncStatus();
      if (initialSync) {
        updateGitSyncUI(initialSync);
        ensureSyncPolling(initialSync);
        if (initialSync.updatedFromRemote) {
          showToast("Đã kéo tiến độ mới nhất từ GitHub!", "success");
        }
      }
    }

    bindEvents();
    renderAll();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
