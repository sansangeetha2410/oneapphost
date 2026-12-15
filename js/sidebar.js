/**
 * sidebar.js — Sidebar expand/collapse, nav highlight, badge dots, tooltips
 */

const Sidebar = (() => {
  // ── Nav item definitions ─────────────────────────────────────────────
  // ── Nav items match React's navItems array exactly (3 items only) ──
  // React App.tsx navItems: dashboard | upload | queue
  // "Approval Review" is NOT a nav item in React — ApprovalScreen is only
  // reachable via SummaryScreen's onOpenApprovalScreen() prop.
  const NAV_ITEMS = [
    { key:"summary",    label:"Dashboard",        icon:"layout-dashboard" },
    { key:"upload",     label:"Upload & Reconcile", icon:"upload",        badge:true, badgeColor:"var(--colors-primary-500)" },
    { key:"queue",      label:"Approval Queue",    icon:"clipboard-check", badge:true, badgeColor:"var(--colors-primary-500)" },
  ];

  let sidebarEl = null;
  let mainEl    = null;

  // ── Build sidebar HTML ───────────────────────────────────────────────
  function buildSidebar() {
    sidebarEl = document.getElementById("app-sidebar");
    mainEl    = document.getElementById("main-content");
    if (!sidebarEl) return;

    const expanded = AppState.get("sidebarExpanded") || false;

    sidebarEl.innerHTML = `
      <!-- Toggle row -->
      <div class="sidebar-toggle-row">
        <button class="sidebar-toggle-btn" id="sidebar-toggle" title="Toggle sidebar" aria-label="Toggle sidebar">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>
      </div>
      <!-- Nav -->
      <nav class="sidebar-nav" id="sidebar-nav">
        ${NAV_ITEMS.map(item => renderNavItem(item)).join("")}
      </nav>
      <!-- Bottom Section: User Profile + Footer -->
      <div class="sidebar-bottom-section">
        <div class="sidebar-user-wrapper" id="sidebar-user-wrapper">
          <div class="sidebar-user-profile" id="sidebar-user-profile" title="User Profile">
            <div class="user-avatar-circle">
              <span id="sidebar-user-avatar-text">AP</span>
            </div>
            <div class="sidebar-user-details" id="sidebar-user-details" style="display:${expanded ? 'flex' : 'none'}">
              <span class="user-primary-name" id="sidebar-user-name">Ajay Paul M</span>
              <span class="user-secondary-id" id="sidebar-user-role">Maker · 013843</span>
            </div>
          </div>
        </div>
        <div class="sidebar-footer" id="sidebar-footer" style="display:${expanded ? 'block' : 'none'}">
          <p class="sidebar-footer-text">FY 2026-27 · Q2</p>
        </div>
      </div>
    `;

    if (expanded) {
      sidebarEl.classList.add("expanded");
      mainEl && mainEl.classList.add("sidebar-expanded");
    }

    bindEvents();
    updateActiveState();
    updateNavVisibility();
  }

  // ── Render single nav item ───────────────────────────────────────────
  function renderNavItem(item) {
    return `
      <div class="nav-item-wrapper" id="nav-wrap-${item.key}" data-key="${item.key}">
        <button class="nav-btn" id="nav-btn-${item.key}" data-screen="${item.key}" aria-label="${item.label}">
          <div class="nav-icon-wrap">
            <span class="nav-icon">${getLucideIcon(item.icon)}</span>
            ${item.badge ? `<span class="nav-badge-dot anim-pulse-dot" style="background:${item.badgeColor}" id="nav-badge-${item.key}"></span>` : ""}
          </div>
          <span class="nav-label" id="nav-label-${item.key}">${item.label}</span>
        </button>
      </div>
    `;
  }

  // ── Inline SVG icons ─────────────────────────────────────────────────
  function getLucideIcon(name) {
    const icons = {
      "layout-dashboard": `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
      "upload": `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`,
      "clipboard-check": `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="m9 12 2 2 4-4"/></svg>`,
      "shield-check": `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`,
    };
    return icons[name] || "";
  }

  // ── Bind event handlers ──────────────────────────────────────────────
  function bindEvents() {
    // Toggle button
    const toggleBtn = document.getElementById("sidebar-toggle");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", toggle);
    }

    // Nav buttons
    NAV_ITEMS.forEach(item => {
      const btn = document.getElementById(`nav-btn-${item.key}`);
      if (!btn) return;

      btn.addEventListener("click", () => {
        if (item.key === "queue" && typeof QueuePage !== "undefined" && QueuePage.resetSearch) {
          QueuePage.resetSearch();
        }
        AppState.navigate(item.key);
      });

      // Tooltip on hover (collapsed only)
      btn.addEventListener("mouseenter", () => showTooltip(item.key, item.label));
      btn.addEventListener("mouseleave", () => hideTooltip());
    });

    // User profile click (expand sidebar if collapsed) + hover tooltip
    const userProfile = document.getElementById("sidebar-user-profile");
    if (userProfile) {
      userProfile.addEventListener("click", () => {
        if (!AppState.get("sidebarExpanded")) {
          hideTooltip();
          toggle();
        }
      });
      userProfile.addEventListener("mouseenter", () => showProfileTooltip());
      userProfile.addEventListener("mouseleave", () => hideTooltip());
    }

    // Listen to state changes for active nav
    AppState.on("change:screen",      () => updateActiveState());
    AppState.on("change:approvedIds",  () => updateBadges());
    AppState.on("change:matchedIds",   () => updateBadges());
    AppState.on("change:recoState",    () => updateBadges());
    AppState.on("change:uploadStage",  () => updateBadges());
    AppState.on("change:rejectedIds",  () => updateBadges());
    AppState.on("change:userRole",     () => {
      updateNavVisibility();
      updateActiveState();
      const currentScreen = AppState.get("screen");
      const role = AppState.get("userRole");
      if (role === "maker" && currentScreen === "queue") {
        AppState.navigate("summary");
      } else if (role === "checker" && currentScreen === "upload") {
        AppState.navigate("queue");
      }
    });
  }

  // ── Nav item visibility by User Role ───────────────────────────────────
  function updateNavVisibility() {
    const role = AppState.get("userRole") || "maker";
    const queueWrap = document.getElementById("nav-wrap-queue");
    const uploadWrap = document.getElementById("nav-wrap-upload");

    // Maker view: hide the 3rd menu called Approval queue
    if (queueWrap) {
      queueWrap.style.display = role === "maker" ? "none" : "";
    }

    // Checker view: hide the upload menu
    if (uploadWrap) {
      uploadWrap.style.display = role === "checker" ? "none" : "";
    }

    // User profile update
    const avatarSpan = document.getElementById("sidebar-user-avatar-text");
    if (avatarSpan) {
      avatarSpan.textContent = role === "checker" ? "RK" : "AP";
    }
    const nameEl = document.getElementById("sidebar-user-name");
    if (nameEl) {
      nameEl.textContent = role === "checker" ? "Rajesh Kumar" : "Ajay Paul M";
    }
    const roleEl = document.getElementById("sidebar-user-role");
    if (roleEl) {
      roleEl.textContent = role === "checker" ? "Checker · 018421" : "Maker · 013843";
    }
  }

  // ── Toggle sidebar ───────────────────────────────────────────────────
  function toggle() {
    const expanded = !AppState.get("sidebarExpanded");
    AppState.set("sidebarExpanded", expanded);
    sidebarEl.classList.toggle("expanded", expanded);
    mainEl && mainEl.classList.toggle("sidebar-expanded", expanded);

    // Nav labels visibility
    NAV_ITEMS.forEach(item => {
      const label = document.getElementById(`nav-label-${item.key}`);
      if (label) label.style.display = expanded ? "" : "none";
    });

    // Sidebar user details (Name & Employee ID)
    const userDetails = document.getElementById("sidebar-user-details");
    if (userDetails) userDetails.style.display = expanded ? "flex" : "none";

    // Footer
    const footer = document.getElementById("sidebar-footer");
    if (footer) footer.style.display = expanded ? "block" : "none";
  }

  // ── Update active nav state ──────────────────────────────────────────
  function updateActiveState() {
    const screen = AppState.get("screen");
    // Map sub-screens to their parent nav item.
    // "approval" screen maps to no sidebar item (accessed via SummaryScreen CTA)
    // so when on approval screen, no sidebar item is highlighted — same as React.
    const screenToNav = {
      summary:      "summary",
      upload:       "upload",
      queue:        "queue",
      comparison:   "summary",
      matchSummary: "summary",
      accounting:   "summary",
      approval:     null,        // Not a sidebar nav item in React
    };
    const activeNav = screenToNav[screen] ?? "summary";

    NAV_ITEMS.forEach(item => {
      const btn = document.getElementById(`nav-btn-${item.key}`);
      if (btn) btn.classList.toggle("active", item.key === activeNav);
    });
  }

  // ── Badge dot visibility ─────────────────────────────────────────────
  // React badge logic (App.tsx navItems):
  //   upload badge: uploadStage === "uploaded" || uploadStage === "reconciling"
  //     color: reconciling → primary, uploaded → warnings
  //   queue badge:  approvedIds.size > 0 || rejectedIds.size > 0
  //     color: always primary
  function updateBadges() {
    const matchedIds   = AppState.get("matchedIds");
    const approvedIds  = AppState.get("approvedIds");
    const rejectedIds  = AppState.get("rejectedIds");
    const uploadStage  = AppState.get("uploadStage") || "idle";

    // Upload badge: show when uploaded or reconciling (matches React)
    const uploadBadge = document.getElementById("nav-badge-upload");
    if (uploadBadge) {
      const showUploadBadge = uploadStage === "uploaded" || uploadStage === "reconciling";
      uploadBadge.style.display = showUploadBadge ? "" : "none";
      // Color: reconciling → primary blue, uploaded → warnings yellow
      uploadBadge.style.background = uploadStage === "reconciling"
        ? "var(--colors-primary-500)"
        : "var(--colors-warnings-500)";
    }

    // Queue badge: show when approvedIds or rejectedIds have items (matches React)
    const queueBadge = document.getElementById("nav-badge-queue");
    if (queueBadge) {
      const showQueueBadge = (approvedIds && approvedIds.size > 0) || (rejectedIds && rejectedIds.size > 0);
      queueBadge.style.display = showQueueBadge ? "" : "none";
    }
  }

  // ── Tooltip ──────────────────────────────────────────────────────────
  let tooltipEl = null;

  function showTooltip(key, label) {
    if (AppState.get("sidebarExpanded")) return; // Only show when collapsed
    const wrap = document.getElementById(`nav-wrap-${key}`);
    if (!wrap) return;
    hideTooltip();
    tooltipEl = document.createElement("div");
    tooltipEl.className = "nav-tooltip";
    tooltipEl.textContent = label;
    wrap.appendChild(tooltipEl);
  }

  function showProfileTooltip() {
    if (AppState.get("sidebarExpanded")) return;
    const wrap = document.getElementById("sidebar-user-wrapper");
    if (!wrap) return;
    hideTooltip();
    const role = AppState.get("userRole") || "maker";
    tooltipEl = document.createElement("div");
    tooltipEl.className = "nav-tooltip";
    tooltipEl.textContent = role === "checker" ? "Rajesh Kumar (Checker · 018421)" : "Ajay Paul M (Maker · 013843)";
    wrap.appendChild(tooltipEl);
  }

  function hideTooltip() {
    if (tooltipEl) {
      tooltipEl.remove();
      tooltipEl = null;
    }
  }

  // ── Public API ───────────────────────────────────────────────────────
  return { buildSidebar, updateActiveState, updateBadges, updateNavVisibility };
})();
