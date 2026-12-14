/* ==========================================================================
   SiliconTrack — GitHub-Style Activity Heatmap & Streak Calculator
   ========================================================================== */

(function (global) {
  "use strict";

  const ST = (global.SiliconTrack = global.SiliconTrack || {});

  const MONTH_LABELS = [
    "Th1", "Th2", "Th3", "Th4", "Th5", "Th6",
    "Th7", "Th8", "Th9", "Th10", "Th11", "Th12"
  ];

  function addDays(date, days) {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    d.setDate(d.getDate() + days);
    return d;
  }

  function getIntensityLevel(count) {
    if (!count || count <= 0) return 0;
    if (count === 1) return 1;
    if (count <= 3) return 2;
    if (count <= 5) return 3;
    return 4;
  }

  function computeStats(activityLog) {
    const log = activityLog || {};
    const getKey = ST.Storage.getLocalDateKey;
    const today = new Date();
    const todayKey = getKey(today);

    // Active days & total count
    const activeKeys = Object.keys(log)
      .filter((k) => log[k] > 0)
      .sort();

    const activeDays = activeKeys.length;
    const todayCount = log[todayKey] || 0;

    // Last 7 days total
    let weekTotal = 0;
    for (let i = 0; i < 7; i++) {
      const k = getKey(addDays(today, -i));
      weekTotal += log[k] || 0;
    }

    // Current streak (counts up to today, or up to yesterday if user hasn't studied today yet)
    let currentStreak = 0;
    let cursor = todayCount > 0 ? today : addDays(today, -1);
    while (true) {
      const key = getKey(cursor);
      if (log[key] && log[key] > 0) {
        currentStreak++;
        cursor = addDays(cursor, -1);
      } else {
        break;
      }
    }

    // Longest streak across all recorded history
    let longestStreak = 0;
    let running = 0;
    let prevDate = null;
    for (let i = 0; i < activeKeys.length; i++) {
      const parts = activeKeys[i].split("-").map(Number);
      const currDate = new Date(parts[0], parts[1] - 1, parts[2]);
      if (prevDate) {
        const diffDays = Math.round((currDate - prevDate) / 86400000);
        if (diffDays === 1) {
          running++;
        } else {
          running = 1;
        }
      } else {
        running = 1;
      }
      if (running > longestStreak) longestStreak = running;
      prevDate = currDate;
    }

    return {
      currentStreak,
      longestStreak,
      activeDays,
      weekTotal,
      todayCount
    };
  }

  /**
   * Render a 26-week GitHub-style calendar heatmap into the given container.
   */
  function renderHeatmap(container, activityLog, options) {
    if (!container) return;
    const weeksCount = (options && options.weeks) || 26;
    const log = activityLog || {};
    const getKey = ST.Storage.getLocalDateKey;
    const formatVN = ST.Storage.formatDateVN;

    const today = new Date();
    const todayClean = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const todayKey = getKey(todayClean);

    // Align grid so columns run Sunday (0) .. Saturday (6), ending on the current week's Saturday
    const endOfWeek = addDays(todayClean, 6 - todayClean.getDay());
    const startDate = addDays(endOfWeek, -(weeksCount * 7 - 1));

    const weeks = [];
    const monthPositions = [];
    let lastMonth = -1;

    for (let w = 0; w < weeksCount; w++) {
      const days = [];
      for (let d = 0; d < 7; d++) {
        const cellDate = addDays(startDate, w * 7 + d);
        const key = getKey(cellDate);
        const isFuture = cellDate > todayClean;
        const count = isFuture ? 0 : log[key] || 0;

        if (d === 0) {
          const m = cellDate.getMonth();
          if (m !== lastMonth) {
            // Avoid overlapping labels on first column if only 1-2 weeks before next month
            if (monthPositions.length === 0 || w - monthPositions[monthPositions.length - 1].week >= 3) {
              monthPositions.push({ week: w, label: MONTH_LABELS[m] });
              lastMonth = m;
            }
          }
        }

        days.push({
          key,
          count,
          level: isFuture ? -1 : getIntensityLevel(count),
          isToday: key === todayKey,
          isFuture
        });
      }
      weeks.push(days);
    }

    // Build Month Header HTML
    let monthHeaderCells = "";
    const monthMap = new Map(monthPositions.map((m) => [m.week, m.label]));
    for (let w = 0; w < weeksCount; w++) {
      const label = monthMap.get(w) || "";
      monthHeaderCells += `<span class="hm-month-cell">${label}</span>`;
    }

    // Build Columns HTML
    let colsHtml = "";
    for (let w = 0; w < weeks.length; w++) {
      let cellsHtml = "";
      for (let d = 0; d < 7; d++) {
        const cell = weeks[w][d];
        if (cell.isFuture) {
          cellsHtml += `<span class="hm-cell hm-future" aria-hidden="true"></span>`;
        } else {
          const tip =
            cell.count > 0
              ? `${formatVN(cell.key)}: ${cell.count} hoạt động học tập`
              : `${formatVN(cell.key)}: Chưa có hoạt động`;
          const todayClass = cell.isToday ? " hm-today" : "";
          cellsHtml += `<span class="hm-cell hm-l${cell.level}${todayClass}" data-date="${cell.key}" data-tip="${tip}" role="img" aria-label="${tip}"></span>`;
        }
      }
      colsHtml += `<div class="hm-col">${cellsHtml}</div>`;
    }

    container.innerHTML = `
      <div class="hm-wrapper">
        <div class="hm-months-row">
          <span class="hm-weekday-spacer"></span>
          <div class="hm-months-track" style="--hm-weeks: ${weeksCount}">${monthHeaderCells}</div>
        </div>
        <div class="hm-body">
          <div class="hm-weekdays" aria-hidden="true">
            <span></span>
            <span>T2</span>
            <span></span>
            <span>T4</span>
            <span></span>
            <span>T6</span>
            <span></span>
          </div>
          <div class="hm-grid" style="--hm-weeks: ${weeksCount}">
            ${colsHtml}
          </div>
        </div>
      </div>
    `;
  }

  ST.Heatmap = {
    computeStats,
    renderHeatmap
  };
})(window);
