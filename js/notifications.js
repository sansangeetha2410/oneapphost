/**
 * notifications.js — Notification bell, panel, and state
 * Replaces React notification state and JSX rendering
 */

const Notifications = (() => {
  let panelVisible = false;
  let listenerAttached = false;
  let clickOutsideAttached = false;

  // ── Build bell + panel HTML ──────────────────────────────────────────
  function buildNotifUI() {
    const wrapper = document.getElementById("notif-wrapper");
    if (!wrapper) return;

    wrapper.innerHTML = `
      <div class="header-right-container">
        <!-- 1. ONEAPP Back Vector Icon with Black Tooltip (Left to Notification) -->
        <div class="header-icon-btn-wrap">
          <button class="header-icon-btn" id="oneapp-back-btn" aria-label="Go Back to ONEAPP">
            <img src="Vector.svg" alt="ONEAPP" class="header-oneapp-icon" />
          </button>
          <div class="header-tooltip">Go Back to ONEAPP</div>
        </div>

        <!-- 2. Notification Bell Icon -->
        <div class="notif-bell-wrapper">
          <button class="notif-bell-btn" id="notif-bell-btn" aria-label="Notifications" title="Notifications">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            <span class="notif-count" id="notif-count" style="display:none">0</span>
          </button>
          <div class="notif-panel" id="notif-panel" style="display:none"></div>
        </div>
      </div>
    `;

    bindBellEvents();
    bindOneAppEvents();
    render();
    if (!listenerAttached) {
      AppState.on("change:notifications", render);
      listenerAttached = true;
    }
  }

  // ── Bind ONEAPP Back Button event ──────────────────────────────────────
  function bindOneAppEvents() {
    const btn = document.getElementById("oneapp-back-btn");
    if (!btn) return;
    btn.addEventListener("click", () => {
      if (typeof Utils !== "undefined" && Utils.showToast) {
        Utils.showToast("Redirecting to ONEAPP Portal...", "info");
      }
    });
  }

  // ── Bind events ──────────────────────────────────────────────────────
  function bindBellEvents() {
    const btn = document.getElementById("notif-bell-btn");
    if (!btn) return;

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      panelVisible = !panelVisible;
      btn.classList.toggle("active", panelVisible);
      const panel = document.getElementById("notif-panel");
      if (panel) panel.style.display = panelVisible ? "block" : "none";
      if (panelVisible) {
        AppState.markAllRead();
        renderPanel();
      }
    });

    if (!clickOutsideAttached) {
      document.addEventListener("click", (e) => {
        const wrapper = document.querySelector(".notif-bell-wrapper");
        if (wrapper && !wrapper.contains(e.target)) {
          panelVisible = false;
          const panel = document.getElementById("notif-panel");
          if (panel) panel.style.display = "none";
          const bellBtn = document.getElementById("notif-bell-btn");
          if (bellBtn) bellBtn.classList.remove("active");
        }
      });
      clickOutsideAttached = true;
    }
  }

  // ── Render badge count ───────────────────────────────────────────────
  function render() {
    const count = AppState.unreadCount();
    const countEl = document.getElementById("notif-count");
    if (countEl) {
      countEl.textContent = count > 9 ? "9+" : count;
      countEl.style.display = count > 0 ? "flex" : "none";
    }
    if (panelVisible) renderPanel();
  }

  // ── Render panel content ─────────────────────────────────────────────
  function renderPanel() {
    const panel = document.getElementById("notif-panel");
    if (!panel) return;

    const notifications = AppState.get("notifications");

    if (notifications.length === 0) {
      panel.innerHTML = `
        <div class="notif-panel-header">
          <span class="notif-panel-title">Notifications</span>
        </div>
        <div class="notif-empty">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--colors-grays-300,#d5d7da)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom:8px;display:block;margin-left:auto;margin-right:auto">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
          No notifications yet
        </div>
      `;
      return;
    }

    const items = notifications.map(n => {
      const iconSvg = getNotifIcon(n.type);
      const timeStr = fmtDateTime(new Date(n.time));
      return `
        <div class="notif-item${n.read ? "" : " unread"}" data-screen="${n.targetScreen || ""}" data-record-id="${n.targetRecordId || ""}">
          <!-- Icon on the LEFT (matches React layout) -->
          <div style="padding-top:1px;flex-shrink:0">${iconSvg}</div>
          <!-- Text content -->
          <div style="flex:1;min-width:0">
            <p class="notif-message">${escHtml(n.message)}</p>
            ${n.detail ? `<p class="notif-detail">${escHtml(n.detail)}</p>` : ""}
            <p class="notif-time">${timeStr}</p>
          </div>
          <!-- Unread dot on the RIGHT (matches React layout) -->
          ${!n.read ? '<span class="notif-unread-dot" style="margin-top:4px"></span>' : ""}
        </div>
      `;
    }).join("");

    panel.innerHTML = `
      <div class="notif-panel-header">
        <span class="notif-panel-title">Notifications</span>
        <button class="notif-clear-btn" id="notif-clear">Clear all</button>
      </div>
      ${items}
    `;

    // Clear button
    const clearBtn = document.getElementById("notif-clear");
    if (clearBtn) {
      clearBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        AppState.clearNotifications();
        renderPanel();
      });
    }

    // Click notif item → navigate
    panel.querySelectorAll(".notif-item[data-screen]").forEach(el => {
      const screen = el.dataset.screen;
      const recordId = el.dataset.recordId;
      if (screen) {
        el.style.cursor = "pointer";
        el.addEventListener("click", () => {
          panelVisible = false;
          const panelEl = document.getElementById("notif-panel");
          if (panelEl) panelEl.style.display = "none";
          const bellBtn = document.getElementById("notif-bell-btn");
          if (bellBtn) bellBtn.classList.remove("active");

          if (recordId) AppState.set("openQueueRecordId", recordId);
          AppState.navigate(screen);
        });
      }
    });
  }

  // ── Notification type icon ────────────────────────────────────────────
  function getNotifIcon(type) {
    const color = {
      success: "var(--colors-success-500)",
      warning: "var(--colors-warnings-500)",
      error:   "var(--colors-error-500)",
      info:    "var(--colors-primary-500)",
    }[type] || "var(--colors-primary-500)";

    if (type === "success") return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;
    if (type === "warning") return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
    if (type === "error")   return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`;
    return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;
  }

  return { buildNotifUI, render };
})();
