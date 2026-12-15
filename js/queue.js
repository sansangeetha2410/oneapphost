/**
 * queue.js — Approval Queue Screen
 * 1:1 Port of QueueScreen.tsx
 */

const QueuePage = (() => {
  const MAKER_NAME = "Priya Sharma";
  const CHECKER_NAME = "Rajesh Kumar";

  const PARTIALLY_MATCHED_IDS = new Set(["2", "6", "9", "11", "16", "20", "24", "28", "32", "36"]);

  const QUEUE_INITIAL_REMARKS = typeof INITIAL_REMARKS !== "undefined" ? INITIAL_REMARKS : {
    "1": [
      { role: "maker", name: MAKER_NAME, text: "Verified against ITD records. No discrepancy found.", date: "12 Jun 2025" },
      { role: "checker", name: CHECKER_NAME, text: "Looks good. Approved.", date: "13 Jun 2025" },
    ],
    "2": [
      { role: "maker", name: MAKER_NAME, text: "Amounts reconcile post adjustment. Sent for checker review.", date: "14 Jun 2025" },
      { role: "checker", name: CHECKER_NAME, text: "Partial match noted. Please re-verify the ₹3,000 gap.", date: "15 Jun 2025" },
    ],
    "3": [
      { role: "maker", name: MAKER_NAME, text: "Auto-matched entries confirmed.", date: "10 Jun 2025" },
    ],
    "4": [
      { role: "maker", name: MAKER_NAME, text: "TDS certificate missing. Sent back for documentation.", date: "08 Jun 2025" },
    ],
    "5": [
      { role: "maker", name: MAKER_NAME, text: "Fully matched. Forwarded for checker approval.", date: "15 Jun 2025" },
      { role: "checker", name: CHECKER_NAME, text: "Verified. Approved without exceptions.", date: "16 Jun 2025" },
    ],
    "6": [
      { role: "maker", name: MAKER_NAME, text: "Book entry discrepancy flagged. Under exception review.", date: "11 Jun 2025" },
    ],
    "7": [
      { role: "maker", name: MAKER_NAME, text: "Missing challan details. Returned for documentation.", date: "09 Jun 2025" },
    ],
    "8": [
      { role: "maker", name: MAKER_NAME, text: "Amount mismatch exceeds threshold. Exception raised.", date: "13 Jun 2025" },
    ],
    "9": [
      { role: "maker", name: MAKER_NAME, text: "Partial match — ₹5,000 difference. Pending checker review.", date: "16 Jun 2025" },
      { role: "checker", name: CHECKER_NAME, text: "Need supporting documents for the ₹5,000 difference.", date: "17 Jun 2025" },
    ],
    "10": [
      { role: "maker", name: MAKER_NAME, text: "Clean match. No issues.", date: "07 Jun 2025" },
    ],
  };

  const CHECKER_REMARK_IDS = new Set(
    Object.entries(QUEUE_INITIAL_REMARKS)
      .filter(([, remarks]) => remarks.some((r) => r.role === "checker"))
      .map(([id]) => id)
  );

  const STATUS_META = {
    "pending": {
      label: "Pending Checker Review",
      shortLabel: "Pending",
      bg: "var(--colors-warnings-50, #fefbe8)", border: "var(--colors-warnings-200, #feee95)",
      color: "var(--colors-warnings-700, #a15c07)", dot: "var(--colors-warnings-500, #eaaa08)",
      svgIcon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--colors-warnings-600, #ca8504)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`
    },
    "approved": {
      label: "Approved by Checker",
      shortLabel: "Approved",
      bg: "var(--colors-success-50, #ecfdf3)", border: "var(--colors-success-200, #abefc6)",
      color: "var(--colors-success-700, #067647)", dot: "var(--colors-success-500, #17b26a)",
      svgIcon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--colors-success-600, #079455)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`
    },
  };

  let localState = {
    activeTab: "checker",      // in approval queue, checker is reviewing
    activeQueueTab: "pending", // "pending" | "approved" - toggle between Pending and Approved
    detailsRecord: null,       // record object or null
    detailsMode: "checker",    // checker
    remarksMap: { ...QUEUE_INITIAL_REMARKS },
    viewedIds: new Set(),
    newRemarkText: "",
    searchTab: "TAN",          // TAN | PAN | Customer Name | Customer Code
    searchQuery: "",
    submittedQuery: "",
    hasSearched: true,        // Landing page immediately displays workitems with Pending selected
    showRejectModal: false,
    rejectModalRemarks: "",
  };

  function resetSearch() {
    localState.searchTab = "TAN";
    localState.searchQuery = "";
    localState.submittedQuery = "";
    localState.hasSearched = true;
    localState.activeQueueTab = "pending";
  }

  function getQueueStatus(r) {
    const approved = AppState.get("approvedIds");
    if (approved && approved.has(r.id)) return "approved";
    if (r.initialQueueStatus === "approved") return "approved";
    return "pending";
  }

  function get26ASEntry(r) {
    return {
      tan: r.tan,
      deducteeCode: r.customerCode || "—",
      totalAmount: r.amount26AS,
      tdsDeducted: Math.round(r.amount26AS * 0.1),
      period: "Apr 2025 – Mar 2026",
      filingDate: "15 Jun 2025",
    };
  }

  function getBookEntries(r) {
    return [
      { subsystem: "Lending",  glCode: "21001", description: "TDS Payable — " + (r.customerName || "").split(" ")[0], postingDate: "31 Mar 2026", amount: Math.round(r.bookAmount * 0.6) },
      { subsystem: "Treasury", glCode: "21004", description: "TDS on Interest", postingDate: "31 Mar 2026", amount: Math.round(r.bookAmount * 0.4) },
    ];
  }

  function render() {
    const root = document.getElementById("screen-root");
    if (!root) return;

    // Check notification auto-open record ID
    const notifId = AppState.get("openQueueRecordId");
    if (notifId) {
      const rec = MOCK_DATA_ALL.find((r) => r.id === notifId);
      if (rec) {
        localState.activeTab = "checker";
        localState.detailsRecord = rec;
        localState.detailsMode = "checker";
        localState.viewedIds.add(rec.id);
      }
      AppState.set("openQueueRecordId", null);
    }

    root.innerHTML = buildHTML();
    bindEvents();
    if (typeof Notifications !== "undefined" && Notifications.buildNotifUI) {
      Notifications.buildNotifUI();
    }
  }

  function buildHTML() {
    const F = "var(--font-noto-sans, sans-serif)";
    const allRecords = MOCK_DATA_ALL;

    const allQueueItems = allRecords.map((r) => ({
      record: r,
      status: getQueueStatus(r),
      remarks: localState.remarksMap[r.id] || QUEUE_INITIAL_REMARKS[r.id] || [],
      isPartialMatch: PARTIALLY_MATCHED_IDS.has(r.id) || r.status === "Partial Match",
      hasNewCheckerRemark: CHECKER_REMARK_IDS.has(r.id) && !localState.viewedIds.has(r.id),
    }));

    // If search has been performed, filter records according to active searchTab and query
    let searchedQueueItems = [];
    if (localState.hasSearched) {
      const q = (localState.submittedQuery || "").trim().toLowerCase();
      const tab = localState.searchTab;

      if (!q) {
        searchedQueueItems = allQueueItems;
      } else {
        // 1. Try matching specifically against active tab
        let matches = allQueueItems.filter(({ record: r }) => {
          if (tab === "TAN") {
            return (r.tan || "").toLowerCase().includes(q);
          }
          if (tab === "PAN") {
            const pan = (typeof PAN_MAP !== "undefined" && PAN_MAP[r.customerCode] ? PAN_MAP[r.customerCode] : "").toLowerCase();
            return pan.includes(q);
          }
          if (tab === "Customer Name") {
            return (r.customerName || "").toLowerCase().includes(q);
          }
          if (tab === "Customer Code") {
            return (r.customerCode || "").toLowerCase().includes(q);
          }
          return false;
        });

        // 2. If tab search yielded nothing or query is numeric/partial, search across ALL fields
        if (matches.length === 0) {
          matches = allQueueItems.filter(({ record: r }) => {
            const pan = (typeof PAN_MAP !== "undefined" && PAN_MAP[r.customerCode] ? PAN_MAP[r.customerCode] : "").toLowerCase();
            return (
              String(r.id).toLowerCase() === q ||
              String(r.id).toLowerCase().includes(q) ||
              (r.customerCode || "").toLowerCase().includes(q) ||
              (r.tan || "").toLowerCase().includes(q) ||
              (r.customerName || "").toLowerCase().includes(q) ||
              pan.includes(q)
            );
          });
        }

        // 3. Fallback for UI mock: if still nothing matched, return allQueueItems so records are always shown
        if (matches.length === 0) {
          matches = allQueueItems;
        }

        searchedQueueItems = matches;
      }
    }

    // Counts for Pending and Approved items
    const sourceItems = localState.hasSearched ? searchedQueueItems : allQueueItems;
    const counts = {
      approved: sourceItems.filter((i) => i.status === "approved").length,
      pending:  sourceItems.filter((i) => i.status === "pending").length,
    };

    const activeTab = "checker"; // Approval queue is dedicated checker view

    function buildAISearchBar(isCompact = false) {
      const maxWidth = isCompact ? "100%" : "720px";
      const flexStyle = isCompact ? "flex:1;" : "";
      const hint = `Search by ${localState.searchTab} (e.g. TAN, PAN, Name, Code)...`;
      return `
      <div class="ai-search-container" style="${flexStyle}max-width:${maxWidth}">
        <!-- Search icon -->
        <div style="display:flex;align-items:center;color:var(--colors-grays-400, #a4a7ae);flex-shrink:0">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
        </div>

        <!-- Search input with search hint text -->
        <input id="queue-search-input" class="ai-search-input" type="text"
          placeholder="${hint}"
          value="${escHtml(localState.searchQuery)}" />

        ${localState.searchQuery ? `
          <button id="queue-search-clear" title="Clear input" style="background:transparent;border:none;cursor:pointer;color:var(--colors-grays-400, #a4a7ae);padding:4px;display:flex;align-items:center;flex-shrink:0">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        ` : ""}

        <!-- Dropdown of values TAN, PAN etc. (AI Model Selection style) -->
        <div style="position:relative;flex-shrink:0">
          <button id="ai-model-picker-btn" type="button" class="ai-model-picker-btn" title="Select search category">
            <span id="ai-model-label">${localState.searchTab}</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" id="ai-model-chevron" style="transition:transform 0.15s;color:var(--colors-grays-400, #a4a7ae)"><polyline points="6 9 12 15 18 9"/></svg>
          </button>
          <div id="ai-model-dropdown-menu" style="display:none;position:absolute;right:0;top:calc(100% + 8px);background:#fff;border:1px solid var(--colors-grays-200, #e9eaeb);border-radius:12px;box-shadow:0 12px 28px rgba(0,0,0,0.12);padding:6px;min-width:170px;z-index:30">
            ${["TAN", "PAN", "Customer Name", "Customer Code"].map(tab => `
              <button type="button" class="ai-dropdown-option" data-tab="${tab}" style="width:100%;display:flex;align-items:center;padding:8px 14px;border:none;background:${localState.searchTab === tab ? "var(--colors-primary-50, #edf3fd)" : "transparent"};color:${localState.searchTab === tab ? "var(--colors-primary-700, #003289)" : "var(--colors-grays-700, #414651)"};font-family:${F};font-size:12px;font-weight:${localState.searchTab === tab ? "600" : "500"};border-radius:8px;cursor:pointer;text-align:left;transition:background 0.12s">
                <span>${tab}</span>
              </button>
            `).join("")}
          </div>
        </div>

        <!-- Search CTA at the right extreme -->
        <button id="queue-search-btn" type="button" class="ai-search-cta">
          Search
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
      </div>`;
    }

    function buildStatusToggle(pendingCount, approvedCount) {
      const isApproved = localState.activeQueueTab === "approved";
      const isPending = localState.activeQueueTab === "pending";
      return `
      <div class="queue-status-toggle-wrapper">
        <button id="queue-toggle-pending" type="button" class="queue-toggle-item-btn ${isPending ? 'active pending-active' : ''}">
          <span>Pending</span>
          <span class="queue-toggle-pill-count">${pendingCount}</span>
        </button>
        <button id="queue-toggle-approved" type="button" class="queue-toggle-item-btn ${isApproved ? 'active approved-active' : ''}">
          <span>Approved</span>
          <span class="queue-toggle-pill-count">${approvedCount}</span>
        </button>
      </div>`;
    }

    const activeItems = (localState.hasSearched ? searchedQueueItems : allQueueItems)
      .filter((i) => i.status === localState.activeQueueTab);

    function renderCardItem(item) {
      const { record, remarks, isPartialMatch, status } = item;
      const latestRemark = remarks[remarks.length - 1];
      const meta = STATUS_META[status] || STATUS_META["pending"];
      const pan = (typeof PAN_MAP !== "undefined" && PAN_MAP[record.customerCode]) ? PAN_MAP[record.customerCode] : "";

      return `
      <div style="background:var(--card, #fff);border:1px solid ${meta.border};border-radius:12px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.04)">
        <!-- Card top -->
        <div style="display:flex;align-items:flex-start;justify-content:space-between;padding:16px 20px;gap:16px">
          <div style="flex:1;min-width:0">
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;flex-wrap:wrap">
              <span style="font-family:${F};font-size:16px;font-weight:600;color:var(--colors-grays-900, #181d27)">
                ${escHtml(record.customerName)}
              </span>
              <span style="font-family:${F};font-size:12px;color:var(--colors-grays-400, #a4a7ae)">${escHtml(record.tan)}</span>
              ${pan ? `
                <span style="font-family:${F};font-size:12px;color:var(--colors-grays-400, #a4a7ae)">PAN: ${escHtml(pan)}</span>
              ` : ""}
              <span style="font-family:${F};font-size:11px;padding:1px 8px;border-radius:4px;background:var(--colors-grays-100, #f5f5f5);color:var(--colors-grays-600, #535862)">${escHtml(record.customerCode || "")}</span>
              ${isPartialMatch ? `
                <span style="font-family:${F};font-size:10px;font-weight:600;padding:2px 9px;border-radius:2px;background:var(--colors-warnings-50, #fefbe8);border:1px solid var(--colors-warnings-200, #feee95);color:var(--colors-warnings-700, #a15c07)">Partially Matched</span>
              ` : ""}
            </div>
            <div style="display:flex;gap:20px;flex-wrap:wrap">
              <div>
                <p style="font-family:${F};font-size:12px;color:var(--colors-grays-400, #a4a7ae);margin:0 0 2px">26AS/168 Amount</p>
                <p style="font-family:${F};font-size:12px;font-weight:600;color:var(--colors-primary-700, #003289);margin:0">${formatCurrency(record.amount26AS)}</p>
              </div>
              <div>
                <p style="font-family:${F};font-size:12px;color:var(--colors-grays-400, #a4a7ae);margin:0 0 2px">Book Amount</p>
                <p style="font-family:${F};font-size:12px;font-weight:600;color:var(--colors-grays-900, #181d27);margin:0">${record.bookAmount > 0 ? formatCurrency(record.bookAmount) : "—"}</p>
              </div>
              ${record.difference !== 0 ? `
              <div>
                <p style="font-family:${F};font-size:12px;color:var(--colors-grays-400, #a4a7ae);margin:0 0 2px">Difference</p>
                <p style="font-family:${F};font-size:12px;font-weight:600;color:var(--colors-error-600, #d92d20);margin:0">${formatCurrency(Math.abs(record.difference))}</p>
              </div>` : ""}
            </div>
          </div>

          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px;flex-shrink:0">
            <span style="display:inline-flex;align-items:center;gap:6px;background:${meta.bg};border:1px solid ${meta.border};border-radius:9999px;padding:5px 14px;font-family:${F};font-size:12px;font-weight:500;color:${meta.color}">
              <span style="width:6px;height:6px;border-radius:50%;background:${meta.dot};flex-shrink:0"></span>
              ${meta.label}
            </span>
            <button class="queue-view-details-btn" data-record-id="${record.id}" style="display:inline-flex;align-items:center;gap:6px;padding:7px 16px;border-radius:9999px;border:1px solid var(--colors-primary-300, #6695ee);background:var(--colors-primary-25, #edf3fd);font-family:${F};font-size:12px;font-weight:600;color:var(--colors-primary-700, #003289);cursor:pointer;position:relative">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              View Details
            </button>
          </div>
        </div>

        <!-- Remarks strip -->
        <div style="border-top:1px solid var(--colors-grays-100, #f5f5f5);background:var(--colors-grays-50, #fafafa)">
          ${latestRemark ? `
            <div style="display:flex;align-items:flex-start;gap:10px;padding:12px 20px">
              <div style="width:28px;height:28px;border-radius:50%;background:${latestRemark.role === "maker" ? "var(--colors-primary-100, #d1e0fa)" : "var(--colors-success-100, #dcfae6)"};display:flex;align-items:center;justify-content:center;flex-shrink:0">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="${latestRemark.role === "maker" ? "var(--colors-primary-700, #003289)" : "var(--colors-success-700, #067647)"}" stroke-width="2"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              </div>
              <div style="flex:1;min-width:0">
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:3px">
                  <span style="font-family:${F};font-size:12px;font-weight:600;color:var(--colors-grays-700, #414651)">
                    ${escHtml(latestRemark.name)}
                  </span>
                  <span style="font-family:${F};font-size:10px;padding:1px 7px;border-radius:9999px;background:${latestRemark.role === "maker" ? "var(--colors-primary-25, #edf3fd)" : "var(--colors-success-50, #ecfdf3)"};color:${latestRemark.role === "maker" ? "var(--colors-primary-700, #003289)" : "var(--colors-success-700, #067647)"}">
                    ${latestRemark.role === "maker" ? "Maker" : "Checker"}
                  </span>
                  <div style="display:flex;align-items:center;gap:4px;margin-left:auto">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="var(--colors-grays-400, #a4a7ae)" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                    <span style="font-family:${F};font-size:12px;color:var(--colors-grays-400, #a4a7ae)">${latestRemark.date}</span>
                  </div>
                  ${remarks.length > 1 ? `<span style="font-family:${F};font-size:10px;color:var(--colors-grays-400, #a4a7ae)">+${remarks.length - 1} more</span>` : ""}
                </div>
                <p style="font-family:${F};font-size:12px;color:var(--colors-grays-600, #535862);margin:0">${escHtml(latestRemark.text)}</p>
              </div>
            </div>
          ` : `
            <div style="display:flex;align-items:center;gap:8px;padding:10px 20px">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--colors-grays-400, #a4a7ae)" stroke-width="2"><circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M6 9v12"/><path d="M13 6h3a2 2 0 0 1 2 2v7"/></svg>
              <span style="font-family:${F};font-size:12px;color:var(--colors-grays-400, #a4a7ae);font-style:italic">Awaiting remarks…</span>
            </div>
          `}
        </div>
      </div>`;
    }

    return `
    <div style="min-height:100vh;background:var(--card, #fff);font-family:${F};max-width:100%;overflow-x:hidden">
      <!-- Header -->
      <header style="background:var(--card, #fff);border-bottom:1px solid var(--colors-grays-200, #e9eaeb);padding:0 28px;height:64px;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:20">
        <!-- Left: Header Approval Queue & secondary information -->
        <div style="display:flex;align-items:center;gap:10px">
          <div style="width:30px;height:30px;border-radius:8px;background:var(--colors-primary-500, #0053e5);display:flex;align-items:center;justify-content:center;flex-shrink:0;color:#fff">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
              <rect x="8" y="2" width="8" height="4" rx="1" ry="1"/>
              <path d="m9 14 2 2 4-4"/>
            </svg>
          </div>
          <div style="display:flex;flex-direction:column;justify-content:center">
            <h1 style="font-family:${F};font-size:var(--text-lg, 16px);font-weight:600;color:var(--colors-grays-900, #181d27);margin:0;line-height:1.2">
              Approval Queue
            </h1>
            <div style="display:flex;align-items:center;gap:5px;margin-top:2px">
              <span style="font-family:${F};font-size:11px;color:var(--colors-grays-400, #a4a7ae)">Reconciliation Automation Engine</span>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="var(--colors-grays-300, #d5d7da)" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
              <span style="font-family:${F};font-size:11px;font-weight:500;color:var(--colors-grays-600, #535862)">Approval Queue</span>
            </div>
          </div>
        </div>

        <!-- Center: 2-Toggle Structure: 1. Maker / 2. Checker -->
        <div class="header-role-toggle" style="display:inline-flex;align-items:center;background:var(--colors-grays-100, #f5f5f5);border:1px solid var(--colors-grays-200, #e9eaeb);border-radius:9999px;padding:3px;gap:2px">
          <button id="queue-role-toggle-maker" type="button" class="role-btn" style="padding:6px 18px;border-radius:9999px;border:none;font-family:${F};font-size:12px;font-weight:600;cursor:pointer;transition:all 0.15s;background:transparent;color:var(--colors-grays-500, #717680);">
            1. Maker
          </button>
          <button id="queue-role-toggle-checker" type="button" class="role-btn active" style="padding:6px 18px;border-radius:9999px;border:none;font-family:${F};font-size:12px;font-weight:600;cursor:pointer;transition:all 0.15s;background:#fff;color:var(--colors-primary-700, #003289);box-shadow:0 1px 3px rgba(0,0,0,0.1);">
            2. Checker
          </button>
        </div>

        <!-- Right: ONEAPP icon and notif icon -->
        <div style="display:flex;align-items:center;gap:12px">
          <div id="notif-wrapper"></div>
        </div>
      </header>

      <main style="max-width:1100px;margin:0 auto;padding:28px 32px;display:flex;flex-direction:column;gap:24px">

        ${!localState.hasSearched ? `
        <!-- ============================================================
             INITIAL STATE: AI Search Field (1 Row) + 2 Toggle Buttons
             ============================================================ -->
        <div style="min-height:calc(100vh - 240px);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:40px 16px;text-align:center;width:100%;box-sizing:border-box">

          <!-- Significantly bigger text at top -->
          <div style="margin-bottom:28px;max-width:760px">
            <h1 style="font-family:${F};font-size:32px;font-weight:700;color:var(--colors-grays-900, #181d27);margin:0;line-height:1.25;letter-spacing:-0.02em">
              Search using TAN, PAN, Customer Name &amp; Customer Code
            </h1>
          </div>

          <!-- Single-row AI search field with model-selection dropdown inside (Reduces usage of 2 rows) -->
          <div style="width:100%;max-width:720px;margin-bottom:24px">
            ${buildAISearchBar(false)}
          </div>

          <!-- 2-Toggle Structure (Approved 19 & Pending 34) -->
          <div style="display:flex;flex-direction:column;align-items:center">
            ${buildStatusToggle(counts.pending, counts.approved)}
          </div>
        </div>
        ` : `
        <!-- ============================================================
             QUEUE VIEW: 1-Row AI Search Bar + 2-Toggle Structure + Work Item Cards
             ============================================================ -->
        <div style="display:flex;flex-direction:column;gap:20px;width:100%">
          <!-- Single-row AI Search field + optional Clear all CTA upon search -->
          <div style="display:flex;align-items:center;gap:12px;width:100%">
            ${buildAISearchBar(true)}
            ${localState.submittedQuery && localState.submittedQuery.trim().length > 0 ? `
              <button class="btn" id="queue-clear-all" style="height:44px;padding:0 18px;border-radius:9999px;font-size:12px;display:inline-flex;align-items:center;gap:6px;white-space:nowrap;flex-shrink:0;background:#ffffff;border:1.5px solid var(--colors-grays-200,#e9eaeb);color:var(--colors-grays-700,#414651);box-shadow:0 1px 3px rgba(0,0,0,0.04);transition:all 0.15s ease" title="Clear all">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
                </svg>
                Clear all
              </button>
            ` : ""}
          </div>

          <!-- 2-Toggle Structure (Approved 19 & Pending 34) -->
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;padding:4px 0">
            ${buildStatusToggle(counts.pending, counts.approved)}
            <span style="font-family:${F};font-size:12px;color:var(--colors-grays-500, #717680);font-weight:500">
              Showing ${activeItems.length} ${localState.activeQueueTab === "pending" ? "pending review" : "approved"} records
            </span>
          </div>

          <!-- Work Item Cards for active toggle (Pending or Approved) -->
          <div style="display:flex;flex-direction:column;gap:12px">
            ${activeItems.length > 0 ? activeItems.map(renderCardItem).join("") : `
              <div style="background:var(--card, #fff);border:1px solid var(--colors-grays-200, #e9eaeb);border-radius:12px;padding:48px 32px;text-align:center">
                <p style="font-family:${F};font-size:13px;color:var(--colors-grays-500, #717680);margin:0">
                  No ${localState.activeQueueTab === "pending" ? "pending" : "approved"} work items found matching this view.
                </p>
              </div>
            `}
          </div>
        </div>
        `}
      </main>

      <!-- Details overlay modal -->
      ${localState.detailsRecord ? buildDetailsModalHTML(localState.detailsRecord) : ""}

      <!-- Checker Rejection Modal -->
      ${localState.showRejectModal && localState.detailsRecord ? buildRejectModalHTML(localState.detailsRecord) : ""}
    </div>`;
  }

  function buildDetailsModalHTML(record) {
    const F = "var(--font-noto-sans, sans-serif)";
    const mode = localState.detailsMode;
    const e26 = get26ASEntry(record);
    const books = getBookEntries(record);
    const remarks = localState.remarksMap[record.id] || [];
    const makerRemarks = remarks.filter((r) => r.role === "maker");
    const checkerRemarks = remarks.filter((r) => r.role === "checker");
    const canMakerAdd = makerRemarks.length < 1;
    const canCheckerAdd = checkerRemarks.length < 1;

    return `
    <div id="queue-modal-backdrop" style="position:fixed;inset:0;background:rgba(24,29,39,0.45);z-index:50;display:flex;align-items:flex-start;justify-content:center;padding:40px 20px;overflow-y:auto">
      <div style="background:var(--card, #fff);border-radius:12px;border:1px solid var(--colors-grays-200, #e9eaeb);box-shadow:0 24px 60px rgba(0,0,0,0.18);width:100%;max-width:940px;overflow:hidden">

        <!-- Modal header -->
        <div style="display:flex;align-items:center;justify-content:space-between;padding:16px 22px;border-bottom:1px solid var(--colors-grays-100, #f5f5f5);background:var(--card, #fff)">
          <div style="display:flex;align-items:center;gap:10px">
            <div style="width:32px;height:32px;border-radius:8px;background:var(--colors-primary-25, #edf3fd);display:flex;align-items:center;justify-content:center">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--colors-primary-600, #0042b7)" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            </div>
            <div>
              <span style="display:block;font-family:${F};font-size:12px;font-weight:600;color:var(--colors-grays-900, #181d27)">
                ${mode === "checker" ? "Checker Review" : "Work Item Details"}
              </span>
              <span style="display:block;font-family:${F};font-size:11px;color:var(--colors-grays-500, #717680)">
                ${escHtml(record.customerName)} · ${escHtml(record.tan)}
              </span>
            </div>
          </div>
          <button id="queue-modal-close" style="width:32px;height:32px;border-radius:6px;border:1px solid var(--colors-grays-200, #e9eaeb);background:transparent;display:flex;align-items:center;justify-content:center;cursor:pointer">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--colors-grays-500, #717680)" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <!-- 30 / 70 comparison -->
        <div style="display:flex;border-bottom:1px solid var(--colors-grays-100, #f5f5f5)">
          <!-- 26AS/168 — 30% -->
          <div style="flex:0 0 30%;width:30%;border-right:1px solid var(--colors-grays-100, #f5f5f5);padding:18px">
            <div style="display:flex;align-items:center;gap:7px;margin-bottom:16px">
              <div style="width:22px;height:22px;border-radius:4px;background:var(--colors-primary-25, #edf3fd);display:flex;align-items:center;justify-content:center">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--colors-primary-600, #0042b7)" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              </div>
              <span style="font-family:${F};font-size:12px;font-weight:600;color:var(--colors-grays-900, #181d27)">Form 26AS/168</span>
            </div>
            ${[
              ["TAN",           e26.tan],
              ["Deductee Code", e26.deducteeCode],
              ["Total Amount",  formatCurrency(e26.totalAmount)],
              ["TDS Deducted",  formatCurrency(e26.tdsDeducted)],
              ["Period",        e26.period],
              ["Filing Date",   e26.filingDate],
            ].map(([label, value]) => `
              <div style="margin-bottom:12px">
                <span style="display:block;font-family:${F};font-size:10px;color:var(--colors-grays-400, #a4a7ae);margin-bottom:2px">${label}</span>
                <span style="display:block;font-family:${F};font-size:12px;font-weight:500;color:var(--colors-grays-900, #181d27)">${escHtml(String(value))}</span>
              </div>
            `).join("")}
          </div>

          <!-- Books — 70% -->
          <div style="flex:1;min-width:0;padding:18px">
            <div style="display:flex;align-items:center;gap:7px;margin-bottom:16px">
              <div style="width:22px;height:22px;border-radius:4px;background:var(--colors-warnings-50, #fefbe8);display:flex;align-items:center;justify-content:center">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--colors-warnings-600, #ca8504)" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
              </div>
              <span style="font-family:${F};font-size:12px;font-weight:600;color:var(--colors-grays-900, #181d27)">Books Bifurcation</span>
              ${record.difference !== 0 ? `
                <span style="margin-left:auto;font-family:${F};font-size:11px;font-weight:500;color:var(--colors-error-600, #d92d20);background:var(--colors-error-50, #fef3f2);border:1px solid var(--colors-error-200, #fecdca);border-radius:9999px;padding:2px 10px">
                  Diff: ${formatCurrency(Math.abs(record.difference))}
                </span>` : ""}
            </div>
            <table style="width:100%;border-collapse:collapse">
              <thead>
                <tr style="background:var(--colors-grays-50, #fafafa);border-bottom:1px solid var(--colors-grays-200, #e9eaeb)">
                  <th style="font-family:${F};font-size:10px;font-weight:600;color:var(--colors-grays-500, #717680);padding:8px 10px;text-align:left;letter-spacing:0.04em;text-transform:uppercase">Subsystem</th>
                  <th style="font-family:${F};font-size:10px;font-weight:600;color:var(--colors-grays-500, #717680);padding:8px 10px;text-align:left;letter-spacing:0.04em;text-transform:uppercase">GL Code</th>
                  <th style="font-family:${F};font-size:10px;font-weight:600;color:var(--colors-grays-500, #717680);padding:8px 10px;text-align:left;letter-spacing:0.04em;text-transform:uppercase">Description</th>
                  <th style="font-family:${F};font-size:10px;font-weight:600;color:var(--colors-grays-500, #717680);padding:8px 10px;text-align:left;letter-spacing:0.04em;text-transform:uppercase">Posting Date</th>
                  <th style="font-family:${F};font-size:10px;font-weight:600;color:var(--colors-grays-500, #717680);padding:8px 10px;text-align:right;letter-spacing:0.04em;text-transform:uppercase">Amount</th>
                </tr>
              </thead>
              <tbody>
                ${books.map((entry) => `
                  <tr style="border-bottom:1px solid var(--colors-grays-100, #f5f5f5)">
                    <td style="font-family:${F};font-size:12px;color:var(--colors-grays-700, #414651);padding:10px">${escHtml(entry.subsystem)}</td>
                    <td style="font-family:${F};font-size:12px;color:var(--colors-grays-700, #414651);padding:10px">${escHtml(entry.glCode)}</td>
                    <td style="font-family:${F};font-size:12px;color:var(--colors-grays-700, #414651);padding:10px">${escHtml(entry.description)}</td>
                    <td style="font-family:${F};font-size:12px;color:var(--colors-grays-500, #717680);padding:10px">${escHtml(entry.postingDate)}</td>
                    <td style="font-family:${F};font-size:12px;font-weight:600;color:var(--colors-grays-900, #181d27);padding:10px;text-align:right">${formatCurrency(entry.amount)}</td>
                  </tr>
                `).join("")}
                <tr style="background:var(--colors-grays-50, #fafafa)">
                  <td colSpan="4" style="font-family:${F};font-size:12px;font-weight:600;color:var(--colors-grays-700, #414651);padding:10px;text-align:right">Total in Books</td>
                  <td style="font-family:${F};font-size:12px;font-weight:600;color:var(--colors-grays-900, #181d27);padding:10px;text-align:right">${formatCurrency(record.bookAmount)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Remarks thread -->
        <div style="padding:18px 22px;border-bottom:1px solid var(--colors-grays-100, #f5f5f5);background:var(--colors-grays-50, #fafafa)">
          <div style="display:flex;align-items:center;gap:6px;margin-bottom:14px">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--colors-grays-500, #717680)" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            <span style="font-family:${F};font-size:12px;font-weight:600;color:var(--colors-grays-700, #414651)">
              Remarks (${remarks.length})
            </span>
          </div>

          ${remarks.length === 0 ? `
            <p style="font-family:${F};font-size:12px;color:var(--colors-grays-400, #a4a7ae);margin:0;font-style:italic">No remarks yet.</p>
          ` : `
            <div style="display:flex;flex-direction:column;gap:10px">
              ${remarks.map((rem) => {
                const isMaker = rem.role === "maker";
                return `
                <div style="display:flex;gap:10px">
                  <div style="width:30px;height:30px;border-radius:50%;background:${isMaker ? "var(--colors-primary-100, #d1e0fa)" : "var(--colors-success-100, #dcfae6)"};display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:1px">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="${isMaker ? "var(--colors-primary-700, #003289)" : "var(--colors-success-700, #067647)"}" stroke-width="2"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                  </div>
                  <div style="flex:1;background:var(--card, #fff);border:1px solid var(--colors-grays-100, #f5f5f5);border-radius:8px;padding:10px 14px">
                    <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
                      <span style="font-family:${F};font-size:12px;font-weight:600;color:var(--colors-grays-900, #181d27)">
                        ${escHtml(rem.name)}
                      </span>
                      <span style="font-family:${F};font-size:10px;font-weight:500;padding:1px 7px;border-radius:9999px;background:${isMaker ? "var(--colors-primary-25, #edf3fd)" : "var(--colors-success-50, #ecfdf3)"};color:${isMaker ? "var(--colors-primary-700, #003289)" : "var(--colors-success-700, #067647)"}">
                        ${isMaker ? "Maker" : "Checker"}
                      </span>
                      <span style="margin-left:auto;font-family:${F};font-size:10px;color:var(--colors-grays-400, #a4a7ae);display:flex;align-items:center;gap:3px">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> ${rem.date}
                      </span>
                    </div>
                    <p style="font-family:${F};font-size:12px;color:var(--colors-grays-700, #414651);margin:0;line-height:1.5">${escHtml(rem.text)}</p>
                  </div>
                </div>`;
              }).join("")}
            </div>
          `}
        </div>

        <!-- Add remark + actions -->
        <div style="padding:16px 22px;background:var(--card, #fff);border-top:1px solid var(--colors-grays-100, #f5f5f5)">
          ${mode === "maker" ? (
            canMakerAdd ? `
              <label style="display:block;font-family:${F};font-size:12px;font-weight:500;color:var(--colors-grays-700, #414651);margin-bottom:8px">
                Add Remark
              </label>
              <div style="display:flex;gap:10px;align-items:flex-end">
                <textarea id="queue-new-remark-input" placeholder="Type your remark…" rows="2" style="flex:1;padding:10px 12px;border:1px solid var(--colors-grays-300, #d5d7da);border-radius:8px;font-family:${F};font-size:12px;color:var(--colors-grays-900, #181d27);background:var(--card, #fff);resize:none;outline:none;box-sizing:border-box">${escHtml(localState.newRemarkText)}</textarea>
                <button id="queue-add-remark-btn" style="height:40px;padding:0 20px;border-radius:9999px;border:none;background:${localState.newRemarkText.trim() ? "var(--colors-primary-600, #0042b7)" : "var(--colors-grays-200, #e9eaeb)"};color:${localState.newRemarkText.trim() ? "#fff" : "var(--colors-grays-400, #a4a7ae)"};font-family:${F};font-size:12px;font-weight:600;cursor:${localState.newRemarkText.trim() ? "pointer" : "not-allowed"};display:flex;align-items:center;gap:6px;flex-shrink:0">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> Add
                </button>
              </div>
            ` : `
              <div style="display:flex;align-items:center;justify-content:space-between">
                <div style="display:flex;align-items:center;gap:6px;color:var(--colors-grays-500, #717680);font-size:12px">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--colors-success-600, #079455)" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                  <span>Maker remark submitted. Only one remark allowed per work item.</span>
                </div>
                <button id="queue-maker-close" style="padding:8px 18px;border-radius:9999px;border:1px solid var(--colors-grays-300, #d5d7da);background:transparent;font-family:${F};font-size:12px;font-weight:500;color:var(--colors-grays-700, #414651);cursor:pointer">Close</button>
              </div>
            `
          ) : (
            `
            ${canCheckerAdd ? `
              <label style="display:block;font-family:${F};font-size:12px;font-weight:500;color:var(--colors-grays-700, #414651);margin-bottom:8px">
                Checker Remarks
              </label>
              <div style="display:flex;gap:10px;align-items:flex-end">
                <textarea id="queue-new-remark-input" placeholder="Enter your remarks before approving or rejecting…" rows="2" style="flex:1;padding:10px 12px;border:1px solid var(--colors-grays-300, #d5d7da);border-radius:8px;font-family:${F};font-size:12px;color:var(--colors-grays-900, #181d27);background:var(--card, #fff);resize:none;outline:none;box-sizing:border-box">${escHtml(localState.newRemarkText)}</textarea>
                <button id="queue-add-remark-btn" style="height:40px;padding:0 20px;border-radius:9999px;border:none;background:${localState.newRemarkText.trim() ? "var(--colors-primary-600, #0042b7)" : "var(--colors-grays-200, #e9eaeb)"};color:${localState.newRemarkText.trim() ? "#fff" : "var(--colors-grays-400, #a4a7ae)"};font-family:${F};font-size:12px;font-weight:600;cursor:${localState.newRemarkText.trim() ? "pointer" : "not-allowed"};display:flex;align-items:center;gap:6px;flex-shrink:0">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> Add
                </button>
              </div>
            ` : `
              <div style="display:flex;align-items:center;gap:6px;color:var(--colors-grays-500, #717680);font-size:12px;margin-bottom:8px">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--colors-success-600, #079455)" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                <span>Checker remark submitted. Only one remark allowed per work item.</span>
              </div>
            `}

            <!-- Checker-only: Approve / Reject CTAs -->
            <div style="display:flex;gap:10px;margin-top:${canCheckerAdd ? "14px" : "4px"};justify-content:flex-end">
              <button id="queue-checker-cancel" style="padding:9px 20px;border-radius:9999px;border:1px solid var(--colors-grays-300, #d5d7da);background:transparent;font-family:${F};font-size:12px;font-weight:500;color:var(--colors-grays-700, #414651);cursor:pointer">
                Cancel
              </button>
              <button id="queue-checker-reject" style="display:inline-flex;align-items:center;gap:6px;padding:9px 20px;border-radius:9999px;border:1px solid var(--colors-error-300, #fda29b);background:var(--colors-error-50, #fef3f2);font-family:${F};font-size:12px;font-weight:600;color:var(--colors-error-700, #b42318);cursor:pointer">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="9" y1="9" x2="15" y2="15"/><line x1="15" y1="9" x2="9" y2="15"/></svg> Reject
              </button>
              <button id="queue-checker-approve" style="display:inline-flex;align-items:center;gap:6px;padding:9px 22px;border-radius:9999px;border:none;background:var(--colors-success-500, #17b26a);font-family:${F};font-size:12px;font-weight:600;color:#fff;cursor:pointer">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg> Approve
              </button>
            </div>
            `
          )}
        </div>
      </div>
    </div>`;
  }

  function buildRejectModalHTML(record) {
    const F = "var(--font-noto-sans, sans-serif)";
    const hasRemark = localState.rejectModalRemarks.trim().length > 0;
    return `
    <div id="queue-reject-modal-backdrop" style="position:fixed;inset:0;background:rgba(24,29,39,0.55);z-index:70;display:flex;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(2px)">
      <div style="background:var(--card, #fff);border-radius:12px;border:1px solid var(--colors-grays-200, #e9eaeb);box-shadow:0 24px 60px rgba(0,0,0,0.2);width:100%;max-width:520px;overflow:hidden">
        
        <!-- Header -->
        <div style="display:flex;align-items:center;justify-content:space-between;padding:20px 24px;border-bottom:1px solid var(--colors-grays-100, #f5f5f5)">
          <div style="display:flex;align-items:center;gap:12px">
            <div style="width:40px;height:40px;border-radius:10px;background:var(--colors-error-50, #fef3f2);border:1px solid var(--colors-error-200, #fecdca);display:flex;align-items:center;justify-content:center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--colors-error-600, #d92d20)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
              </svg>
            </div>
            <div>
              <h2 style="font-family:${F};font-size:16px;font-weight:600;color:var(--colors-grays-900, #181d27);margin:0">
                Reject Work Item
              </h2>
              <p style="font-family:${F};font-size:12px;color:var(--colors-grays-500, #717680);margin:2px 0 0">
                Provide remarks for rejecting this record
              </p>
            </div>
          </div>
          <button id="queue-reject-modal-close" style="width:32px;height:32px;border:none;background:transparent;border-radius:8px;display:flex;align-items:center;justify-content:center;cursor:pointer;color:var(--colors-grays-500, #717680)">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <!-- Body -->
        <div style="padding:20px 24px;display:flex;flex-direction:column;gap:16px">
          <div style="background:var(--colors-grays-50, #fafafa);border:1px solid var(--colors-grays-200, #e9eaeb);border-radius:8px;padding:12px 16px;display:flex;justify-content:space-between;align-items:center">
            <div>
              <span style="display:block;font-family:${F};font-size:12px;font-weight:600;color:var(--colors-grays-900, #181d27)">${escHtml(record.customerName)}</span>
              <span style="display:block;font-family:${F};font-size:11px;color:var(--colors-grays-500, #717680)">TAN: ${escHtml(record.tan)}</span>
            </div>
            <div style="text-align:right">
              <span style="display:block;font-family:${F};font-size:10px;color:var(--colors-grays-400, #a4a7ae)">26AS Amount</span>
              <span style="display:block;font-family:${F};font-size:13px;font-weight:600;color:var(--colors-primary-700, #003289)">${formatCurrency(record.amount26AS)}</span>
            </div>
          </div>

          <div>
            <label style="display:block;font-family:${F};font-size:12px;font-weight:500;color:var(--colors-grays-700, #414651);margin-bottom:8px">
              Remarks for Rejection <span style="color:var(--colors-error-500, #f04438)">*</span>
            </label>
            <textarea id="queue-reject-modal-input" placeholder="Enter remarks explaining why this item is being rejected…" rows="3" style="width:100%;border:1px solid var(--colors-grays-300, #d5d7da);border-radius:8px;padding:10px 12px;font-family:${F};font-size:12px;color:var(--colors-grays-900, #181d27);background:var(--card, #fff);resize:none;outline:none;box-sizing:border-box">${escHtml(localState.rejectModalRemarks)}</textarea>
          </div>
        </div>

        <!-- Footer CTAs -->
        <div style="display:flex;gap:10px;justify-content:flex-end;padding:16px 24px;border-top:1px solid var(--colors-grays-100, #f5f5f5);background:var(--card, #fff)">
          <button id="queue-reject-modal-cancel" style="padding:9px 20px;border-radius:9999px;border:1px solid var(--colors-grays-300, #d5d7da);background:transparent;font-family:${F};font-size:12px;font-weight:500;color:var(--colors-grays-700, #414651);cursor:pointer">
            Cancel
          </button>
          <button id="queue-reject-modal-confirm" ${!hasRemark ? "disabled" : ""} style="display:inline-flex;align-items:center;gap:6px;padding:9px 22px;border-radius:9999px;border:none;background:${hasRemark ? "var(--colors-error-600, #d92d20)" : "var(--colors-grays-200, #e9eaeb)"};font-family:${F};font-size:12px;font-weight:600;color:${hasRemark ? "#fff" : "var(--colors-grays-400, #a4a7ae)"};cursor:${hasRemark ? "pointer" : "not-allowed"}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="9" y1="9" x2="15" y2="15"/><line x1="15" y1="9" x2="9" y2="15"/></svg>
            Reject
          </button>
        </div>

      </div>
    </div>`;
  }

  function bindEvents() {
    // Back button
    const backBtn = document.getElementById("queue-back-btn");
    if (backBtn) {
      backBtn.addEventListener("click", () => {
        resetSearch();
        AppState.navigate("summary");
      });
    }

    // Role toggle back to Maker
    const roleToggleMaker = document.getElementById("queue-role-toggle-maker");
    if (roleToggleMaker) {
      roleToggleMaker.addEventListener("click", () => {
        AppState.set("userRole", "maker");
        AppState.navigate("summary");
      });
    }

    const roleToggleChecker = document.getElementById("queue-role-toggle-checker");
    if (roleToggleChecker) {
      roleToggleChecker.addEventListener("click", () => {
        AppState.set("userRole", "checker");
        render();
      });
    }

    // 2-Toggle Structure: Approved & Pending
    const toggleApproved = document.getElementById("queue-toggle-approved");
    if (toggleApproved) {
      toggleApproved.addEventListener("click", () => {
        localState.activeQueueTab = "approved";
        localState.hasSearched = true;
        render();
      });
    }

    const togglePending = document.getElementById("queue-toggle-pending");
    if (togglePending) {
      togglePending.addEventListener("click", () => {
        localState.activeQueueTab = "pending";
        localState.hasSearched = true;
        render();
      });
    }

    // AI Model Picker Dropdown inside search field
    const aiModelBtn = document.getElementById("ai-model-picker-btn");
    const aiModelMenu = document.getElementById("ai-model-dropdown-menu");
    const aiChevron = document.getElementById("ai-model-chevron");
    if (aiModelBtn && aiModelMenu) {
      aiModelBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const isOpen = aiModelMenu.style.display !== "none";
        aiModelMenu.style.display = isOpen ? "none" : "block";
        if (aiChevron) aiChevron.style.transform = isOpen ? "" : "rotate(180deg)";
      });

      aiModelMenu.querySelectorAll(".ai-dropdown-option").forEach((opt) => {
        opt.addEventListener("click", (e) => {
          e.stopPropagation();
          const tab = opt.getAttribute("data-tab");
          if (tab) {
            localState.searchTab = tab;
            render();
            const input = document.getElementById("queue-search-input");
            if (input) input.focus();
          }
        });
      });

      document.addEventListener("click", (e) => {
        if (aiModelBtn && !aiModelBtn.contains(e.target) && aiModelMenu && !aiModelMenu.contains(e.target)) {
          aiModelMenu.style.display = "none";
          if (aiChevron) aiChevron.style.transform = "";
        }
      });
    }

    // Search input
    const searchInput = document.getElementById("queue-search-input");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        localState.searchQuery = e.target.value;
      });
      searchInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") executeSearch();
      });
    }

    // Search button
    const searchBtn = document.getElementById("queue-search-btn");
    if (searchBtn) {
      searchBtn.addEventListener("click", executeSearch);
    }

    // Clear search button (inside search input)
    const searchClear = document.getElementById("queue-search-clear");
    if (searchClear) {
      searchClear.addEventListener("click", () => {
        localState.searchQuery = "";
        localState.submittedQuery = "";
        render();
        const input = document.getElementById("queue-search-input");
        if (input) input.focus();
      });
    }

    // Clear all CTA with reload icon (displayed beside search upon search)
    const clearAllBtn = document.getElementById("queue-clear-all");
    if (clearAllBtn) {
      clearAllBtn.addEventListener("click", () => {
        localState.searchQuery = "";
        localState.submittedQuery = "";
        render();
        const input = document.getElementById("queue-search-input");
        if (input) input.focus();
      });
    }

    // Quick chip buttons
    document.querySelectorAll(".queue-quick-chip").forEach((chip) => {
      chip.addEventListener("click", (e) => {
        localState.searchTab = e.currentTarget.getAttribute("data-tab") || "TAN";
        localState.searchQuery = e.currentTarget.getAttribute("data-val") || "";
        executeSearch();
      });
    });

    // View Details buttons
    document.querySelectorAll(".queue-view-details-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const recId = e.currentTarget.getAttribute("data-record-id");
        const rec = MOCK_DATA_ALL.find((r) => r.id === recId);
        if (rec) {
          localState.detailsRecord = rec;
          localState.detailsMode = localState.activeTab;
          localState.viewedIds.add(recId);
          render();
        }
      });
    });

    // Modal Close
    const modalCloseBtn = document.getElementById("queue-modal-close");
    if (modalCloseBtn) {
      modalCloseBtn.addEventListener("click", () => {
        localState.detailsRecord = null;
        localState.newRemarkText = "";
        render();
      });
    }

    // New remark textarea input
    const remarkInput = document.getElementById("queue-new-remark-input");
    if (remarkInput) {
      remarkInput.addEventListener("input", (e) => {
        localState.newRemarkText = e.target.value;
        const addBtn = document.getElementById("queue-add-remark-btn");
        if (addBtn) {
          const hasVal = localState.newRemarkText.trim().length > 0;
          addBtn.style.background = hasVal ? "var(--colors-primary-600, #0042b7)" : "var(--colors-grays-200, #e9eaeb)";
          addBtn.style.color = hasVal ? "#fff" : "var(--colors-grays-400, #a4a7ae)";
          addBtn.style.cursor = hasVal ? "pointer" : "not-allowed";
        }
      });
    }

    // Add remark button
    const addRemarkBtn = document.getElementById("queue-add-remark-btn");
    if (addRemarkBtn) {
      addRemarkBtn.addEventListener("click", () => {
        const text = localState.newRemarkText.trim();
        if (!text || !localState.detailsRecord) return;
        const recId = localState.detailsRecord.id;
        const name = localState.detailsMode === "maker" ? MAKER_NAME : CHECKER_NAME;
        const todayDate = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
        const newRem = { role: localState.detailsMode, name, text, date: todayDate };

        if (!localState.remarksMap[recId]) localState.remarksMap[recId] = [];
        localState.remarksMap[recId].push(newRem);

        localState.newRemarkText = "";
        render();
      });
    }

    // Checker Cancel
    const cancelBtn = document.getElementById("queue-checker-cancel");
    if (cancelBtn) {
      cancelBtn.addEventListener("click", () => {
        localState.detailsRecord = null;
        localState.newRemarkText = "";
        render();
      });
    }

    // Checker Reject -> Opens rejection popup
    const rejectBtn = document.getElementById("queue-checker-reject");
    if (rejectBtn) {
      rejectBtn.addEventListener("click", () => {
        if (!localState.detailsRecord) return;
        localState.showRejectModal = true;
        localState.rejectModalRemarks = localState.newRemarkText ? localState.newRemarkText.trim() : "";
        render();
      });
    }

    // Rejection modal input
    const rejectInput = document.getElementById("queue-reject-modal-input");
    if (rejectInput) {
      rejectInput.addEventListener("input", (e) => {
        localState.rejectModalRemarks = e.target.value;
        const confirmBtn = document.getElementById("queue-reject-modal-confirm");
        if (confirmBtn) {
          const hasVal = localState.rejectModalRemarks.trim().length > 0;
          confirmBtn.disabled = !hasVal;
          confirmBtn.style.background = hasVal ? "var(--colors-error-600, #d92d20)" : "var(--colors-grays-200, #e9eaeb)";
          confirmBtn.style.color = hasVal ? "#fff" : "var(--colors-grays-400, #a4a7ae)";
          confirmBtn.style.cursor = hasVal ? "pointer" : "not-allowed";
        }
      });
    }

    // Rejection modal close & cancel
    const rejectCancel = document.getElementById("queue-reject-modal-cancel");
    const rejectClose = document.getElementById("queue-reject-modal-close");
    const closeReject = () => {
      localState.showRejectModal = false;
      render();
    };
    if (rejectCancel) rejectCancel.addEventListener("click", closeReject);
    if (rejectClose) rejectClose.addEventListener("click", closeReject);

    // Rejection modal confirm Reject
    const rejectConfirm = document.getElementById("queue-reject-modal-confirm");
    if (rejectConfirm) {
      rejectConfirm.addEventListener("click", () => {
        const text = localState.rejectModalRemarks.trim();
        if (!text || !localState.detailsRecord) return;
        const recId = localState.detailsRecord.id;
        const todayDate = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
        if (!localState.remarksMap[recId]) localState.remarksMap[recId] = [];
        localState.remarksMap[recId].push({
          role: "checker",
          name: CHECKER_NAME,
          text: text,
          date: todayDate,
        });
        AppState.set("rejectedIds", new Set([...AppState.get("rejectedIds"), recId]));
        AppState.set("approvedIds", new Set([...AppState.get("approvedIds")].filter((id) => id !== recId)));
        localState.showRejectModal = false;
        localState.detailsRecord = null;
        localState.newRemarkText = "";
        localState.rejectModalRemarks = "";
        render();
      });
    }

    // Maker Close button
    const makerClose = document.getElementById("queue-maker-close");
    if (makerClose) {
      makerClose.addEventListener("click", () => {
        localState.detailsRecord = null;
        localState.newRemarkText = "";
        render();
      });
    }

    // Backdrop clicks
    const modalBackdrop = document.getElementById("queue-modal-backdrop");
    if (modalBackdrop) {
      modalBackdrop.addEventListener("click", (e) => {
        if (e.target === modalBackdrop && !localState.showRejectModal) {
          localState.detailsRecord = null;
          localState.newRemarkText = "";
          render();
        }
      });
    }

    const rejectBackdrop = document.getElementById("queue-reject-modal-backdrop");
    if (rejectBackdrop) {
      rejectBackdrop.addEventListener("click", (e) => {
        if (e.target === rejectBackdrop) {
          localState.showRejectModal = false;
          render();
        }
      });
    }

    // Checker Approve
    const approveBtn = document.getElementById("queue-checker-approve");
    if (approveBtn) {
      approveBtn.addEventListener("click", () => {
        if (!localState.detailsRecord) return;
        const recId = localState.detailsRecord.id;
        const text = localState.newRemarkText.trim();
        if (text) {
          const todayDate = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
          if (!localState.remarksMap[recId]) localState.remarksMap[recId] = [];
          localState.remarksMap[recId].push({
            role: "checker",
            name: CHECKER_NAME,
            text: text,
            date: todayDate,
          });
        }
        AppState.set("approvedIds", new Set([...AppState.get("approvedIds"), recId]));
        AppState.set("rejectedIds", new Set([...AppState.get("rejectedIds")].filter((id) => id !== recId)));
        localState.detailsRecord = null;
        localState.newRemarkText = "";
        render();
      });
    }
  }

  function executeSearch() {
    localState.submittedQuery = localState.searchQuery.trim();
    localState.hasSearched = true;
    render();
    const input = document.getElementById("queue-search-input");
    if (input) {
      input.focus();
      const len = input.value.length;
      input.setSelectionRange(len, len);
    }
  }

  function addRemarkForRecord(recordId, role, text) {
    if (!text) return;
    const name = role === "maker" ? MAKER_NAME : CHECKER_NAME;
    const todayDate = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
    if (!localState.remarksMap[recordId]) localState.remarksMap[recordId] = [];
    localState.remarksMap[recordId].push({ role, name, text, date: todayDate });
  }

  return { render, resetSearch, addRemarkForRecord };
})();
