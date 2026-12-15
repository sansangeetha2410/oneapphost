/**
 * router.js — Single-page hash-based router
 * Renders the correct screen into #screen-root based on AppState.screen
 */

const Router = (() => {
  let currentScreen = null;

  // ── Screen registry ──────────────────────────────────────────────────
  // IMPORTANT: "approval" is NOT a directly accessible screen in React.
  // ApprovalScreen is rendered only when SummaryScreen calls onOpenApprovalScreen().
  // We keep the renderer function for internal programmatic navigation only,
  // but it is NOT in the hash-addressable set (no direct URL access).
  const SCREENS = {
    summary:       () => SummaryPage.render(),
    upload:        () => UploadPage.render(),
    queue:         () => QueuePage.render(),
    comparison:    () => ComparisonPage.render(),
    matchSummary:  () => MatchSummaryPage.render(),
    accounting:    () => AccountingPage.render(),
  };

  // Internal registry (includes approval for programmatic navigation only)
  const ALL_RENDERERS = {
    ...SCREENS,
    approval: () => ApprovalPage.render(),
  };

  // ── Initialize router ────────────────────────────────────────────────
  function init() {
    // Navigate event (fired by AppState.navigate)
    window.addEventListener("navigate", (e) => {
      renderScreen(e.detail.screen);
    });

    // Handle back/forward
    window.addEventListener("popstate", (e) => {
      if (e.state && e.state.screen) {
        AppState.raw().screen = e.state.screen;
        if (e.state.selectedTransaction) AppState.raw().selectedTransaction = e.state.selectedTransaction;
        renderScreen(e.state.screen);
      } else {
        const hash = location.hash.replace("#", "");
        if (hash && SCREENS[hash]) renderScreen(hash);
      }
    });

    // Handle direct hash changes
    window.addEventListener("hashchange", () => {
      const hash = location.hash.replace("#", "");
      if (hash && SCREENS[hash] && AppState.get("screen") !== hash) {
        AppState.raw().screen = hash;
        renderScreen(hash);
      }
    });

    // Read initial hash
    const hash = location.hash.replace("#", "");
    const initialScreen = SCREENS[hash] ? hash : (AppState.get("userRole") === "checker" ? "queue" : "summary");
    history.replaceState({ screen: initialScreen }, "", `#${initialScreen}`);
    renderScreen(initialScreen);
  }

  // ── Render a screen ───────────────────────────────────────────────────
  function renderScreen(screen) {
    // Hash-addressable screens are limited to SCREENS (no direct #approval URL)
    // but programmatic navigation (e.g., SummaryPage → approval) uses ALL_RENDERERS
    const isHashNav = !ALL_RENDERERS[screen] || false;
    if (!ALL_RENDERERS[screen]) screen = "summary";
    // Block direct hash navigation to approval (not a React URL route)
    if (!SCREENS[screen] && screen === "approval") {
      // Only allow approval via internal programmatic call, not URL hash
      // Check if this was a hash-based navigation attempt
      const currentHash = location.hash.replace("#", "");
      if (currentHash === "approval") {
        // Block: redirect to summary
        history.replaceState({ screen: "summary" }, "", "#summary");
        screen = "summary";
      }
    }

    if (currentScreen !== "queue" && screen === "queue" && typeof QueuePage !== "undefined" && QueuePage.resetSearch) {
      QueuePage.resetSearch();
    }

    currentScreen = screen;
    AppState.raw().screen = screen;

    const root = document.getElementById("screen-root");
    if (!root) return;

    // Update sidebar active state
    Sidebar.updateActiveState();

    // Call the screen renderer (ALL_RENDERERS includes approval for programmatic use)
    ALL_RENDERERS[screen]();

    // Mount header controls inside the header container of the active screen
    if (typeof Notifications !== "undefined" && Notifications.buildNotifUI) {
      Notifications.buildNotifUI();
    }
  }

  return { init, renderScreen };
})();
