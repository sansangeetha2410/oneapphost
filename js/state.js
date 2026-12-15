/**
 * state.js — Global application state manager
 * Replaces React's useState + prop drilling with a simple event-based store
 */

const AppState = (() => {
  // ── Internal state ─────────────────────────────────────────────────────
  let _state = {
    // ── User Role ──
    userRole: "maker",           // maker | checker

    // ── Navigation ──
    screen: "summary",           // summary | upload | queue | comparison | matchSummary | accounting | approval

    // ── Sidebar ──
    sidebarExpanded: false,

    // ── Upload pipeline ──
    uploadStage: "idle",         // idle | uploading | uploaded | invalid | reconciling | done
    uploadFile: null,            // File object
    uploadAttempt: 0,            // 0=first (fails), 1+=succeeds
    documentType: "Form 26AS",
    uploadMeta: { financialYears: ["2026-27"], quarters: ["Q2"] },

    // ── Reconciliation ──
    recoState: "idle",           // idle | loading | done

    // ── Record sets ──
    matchedIds:  new Set(),      // manually matched
    approvedIds: new Set(),
    rejectedIds: new Set(),

    // ── Navigation context ──
    selectedTransaction: null,   // record for ComparisonScreen
    viewingMatchRecord: null,     // record for MatchSummaryScreen
    accountingRecord: null,       // record for AccountingPreviewScreen
    openQueueRecordId: null,

    // ── Notifications ──
    notifications: [],
    notifIdCounter: 100,

    // ── Derived ──
    activeQuarters: ["Q2"],
  };

  // ── Listeners ─────────────────────────────────────────────────────────
  const _listeners = {};

  // ── Init notifications from checker remarks ──────────────────────
  // Matches React App.tsx CHECKER_REMARK_NOTIFS exactly:
  //   id: "checker-init-{n}", type: "info" for all, messages: "New checker remark — {name}"
  function _initNotifications() {
    const checkerRemarks = [
      { id: "1", customerName: "Acme Corporation Ltd",   remark: "Looks good. Approved." },
      { id: "2", customerName: "Tech Solutions Pvt Ltd", remark: "Please re-verify the ₹3,000 gap." },
      { id: "5", customerName: "Sunrise Enterprises",    remark: "Verified. Approved without exceptions." },
      { id: "9", customerName: "Urban Development Corp", remark: "Need supporting documents for the ₹5,000 difference." },
    ];
    const now = Date.now();
    _state.notifications = checkerRemarks.map((n, i) => ({
      id: `checker-init-${n.id}`,
      message: `New checker remark — ${n.customerName}`,
      detail: n.remark,
      type: "info",            // All "info" in React
      targetScreen: "queue",
      targetRecordId: n.id,
      read: false,
      time: new Date(now - (checkerRemarks.length - i) * 60000),
    }));
  }
  _initNotifications();

  // ── Core API ─────────────────────────────────────────────────────────
  return {
    // Get a state value
    get(key) {
      return _state[key];
    },

    // Set a state value and emit change
    set(key, value) {
      _state[key] = value;
      this.emit("change", { key, value });
      this.emit(`change:${key}`, value);
    },

    // Emit an event
    emit(event, data) {
      if (_listeners[event]) {
        _listeners[event].forEach(fn => fn(data));
      }
    },

    // Subscribe to state changes
    on(event, fn) {
      if (!_listeners[event]) _listeners[event] = [];
      _listeners[event].push(fn);
      return () => {
        _listeners[event] = _listeners[event].filter(f => f !== fn);
      };
    },

    // ── Navigation helpers ──
    navigate(screen, extra = {}) {
      Object.assign(_state, extra);
      this.set("screen", screen);
      // Update URL hash for history support
      history.pushState({screen, ...extra}, "", `#${screen}`);
      window.dispatchEvent(new CustomEvent("navigate", { detail: { screen, ...extra } }));
    },

    // ── Record action helpers ──
    handleApprove(id) {
      _state.approvedIds = new Set(_state.approvedIds).add(id);
      _state.rejectedIds = new Set(_state.rejectedIds);
      _state.rejectedIds.delete(id);
      const rec = MOCK_DATA_ALL.find(r => r.id === id);
      if (rec) {
        this.addNotification(
          `${rec.customerName} (${rec.tan}) approved`,
          "success",
          "queue"
        );
      }
      this.emit("change", { key:"approvedIds" });
    },

    handleReject(id) {
      _state.rejectedIds = new Set(_state.rejectedIds).add(id);
      _state.approvedIds = new Set(_state.approvedIds);
      _state.approvedIds.delete(id);
      const rec = MOCK_DATA_ALL.find(r => r.id === id);
      if (rec) {
        this.addNotification(
          `${rec.customerName} (${rec.tan}) sent for exception`,
          "error",
          "queue"
        );
      }
      this.emit("change", { key:"rejectedIds" });
      this.emit("change:rejectedIds", _state.rejectedIds);
    },

    handleMatch(id) {
      _state.matchedIds = new Set(_state.matchedIds).add(id);
      this.emit("change", { key:"matchedIds" });
    },

    // ── Notification helpers ──
    addNotification(message, type = "info", targetScreen = null, detail = null) {
      const notif = {
        id: String(++_state.notifIdCounter),
        message,
        type,
        targetScreen,
        detail,
        read: false,
        time: new Date(),
      };
      _state.notifications = [notif, ..._state.notifications.slice(0, 19)];
      this.emit("change:notifications", _state.notifications);
    },

    markAllRead() {
      _state.notifications = _state.notifications.map(n => ({ ...n, read: true }));
      this.emit("change:notifications", _state.notifications);
    },

    clearNotifications() {
      _state.notifications = [];
      this.emit("change:notifications", []);
    },

    unreadCount() {
      return _state.notifications.filter(n => !n.read).length;
    },

    // ── Active data (current quarter selection) ──
    getActiveData() {
      const quarters = _state.activeQuarters;
      if (!quarters || quarters.length === 0) return MOCK_DATA_RECONCILED;
      let rows = [];
      quarters.forEach(q => {
        const qData = PERIOD_DATA[q];
        if (qData) rows = rows.concat(qData);
      });
      // deduplicate by id (take first)
      const seen = new Set();
      return rows.filter(r => {
        if (seen.has(r.id)) return false;
        seen.add(r.id);
        return true;
      });
    },

    // ── Expose underlying state for direct reads ──
    raw() { return _state; },
  };
})();
