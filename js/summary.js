/**
 * summary.js — Dashboard / Summary Screen
 * Complete port of SummaryScreen.tsx
 */

const SummaryPage = (() => {
  const PAGE_SIZE = 10;
  const QUARTERS_ALL = ["Q1","Q2","Q3","Q4"];

  // ── Local state ─────────────────────────────────────────────────────
  let localState = {
    selectedQuarters: ["All"],
    showQuarterDropdown: false,
    selectedFinancialYear: "2025-2026",
    bookDate: formatGcpDate(new Date("2026-05-15T10:30:00")),
    refreshing: false,
    searchQuery: "",
    submittedQuery: "",
    hasSearched: true,
    searchTab: "TAN",    // TAN | PAN | Customer Name | Customer Code
    selectedIssueType: "",
    selectedMonth: "",
    selectedStatus: "Partial Match",
    currentPage: 1,
    exceptionRecord: null,
    exceptionRemarks: "",
    rejectRecord: null,
    rejectRemarks: "",
    rejectedSummaryRecord: null,
    confirming: false,   // not a modal — just for inline approve
    hoveredRow: null,
  };

  function render() {
    const root = document.getElementById("screen-root");
    if (!root) return;
    const tableWrapper = root.querySelector(".data-table-wrapper");
    const scrollLeft = tableWrapper ? tableWrapper.scrollLeft : 0;
    const scrollTop = tableWrapper ? tableWrapper.scrollTop : 0;
    const windowScrollY = window.scrollY;

    root.innerHTML = buildHTML();
    bindEvents();
    if (typeof Notifications !== "undefined" && Notifications.buildNotifUI) {
      Notifications.buildNotifUI();
    }

    const newWrapper = root.querySelector(".data-table-wrapper");
    if (newWrapper) {
      newWrapper.scrollLeft = scrollLeft;
      newWrapper.scrollTop = scrollTop;
    }
    window.scrollTo(0, windowScrollY);
  }

  // ── Compute data for current state ──────────────────────────────────
  function getEffectiveQuarters() {
    const qs = localState.selectedQuarters;
    if (!qs || qs.length === 0 || qs.includes("All")) {
      return ["Q1", "Q2", "Q3", "Q4"];
    }
    return qs;
  }

  function getBaseData() {
    const effectiveQs = getEffectiveQuarters();
    const recoState = AppState.get("recoState") || "idle";
    if (effectiveQs.length === 1) {
      const q = effectiveQs[0];
      return PERIOD_DATA[q] || (recoState === "done" ? MOCK_DATA_RECONCILED : MOCK_DATA);
    }
    let merged = [];
    for (const q of effectiveQs) {
      for (const r of (PERIOD_DATA[q] || [])) {
        merged.push({ ...r, id: `${q}-${r.id}` });
      }
    }
    return merged;
  }

  function getActiveData() {
    const matchedIds  = AppState.get("matchedIds");
    const rejectedIds = AppState.get("rejectedIds");
    const base = getBaseData();
    if (!matchedIds || matchedIds.size === 0) return base;
    return base.map(r => {
      if (!matchedIds.has(r.id)) return r;
      if (rejectedIds && rejectedIds.has(r.id)) return r;
      return { ...r, status: "Manually Matched", issueType: undefined };
    });
  }

  function computeKPIs(activeData) {
    const fullyMatched   = activeData.filter(r => r.status === "Fully Matched");
    const manuallyMatched= activeData.filter(r => r.status === "Manually Matched");
    const partialMatch   = activeData.filter(r => r.status === "Partial Match");
    const unmatched      = activeData.filter(r => r.status === "Unmatched");
    const missing26AS    = unmatched.filter(r => r.issueType === "Missing in 26AS" || r.issueType === "Missing in 26AS/168");
    const missingBooks   = unmatched.filter(r => r.issueType === "Missing in Books");

    return {
      totalRecords: activeData.length,
      totalAmount: activeData.reduce((sum, r) => sum + Math.max(r.amount26AS, r.bookAmount), 0),
      matchedCount: fullyMatched.length + manuallyMatched.length,
      matchedAmount: [...fullyMatched, ...manuallyMatched].reduce((s,r)=>s+r.amount26AS,0),
      missing26ASCount: missing26AS.length,
      missing26ASAmount: missing26AS.reduce((s,r)=>s+r.bookAmount,0),
      partialCount: partialMatch.length,
      partialAmount: partialMatch.reduce((s,r)=>s+Math.abs(r.difference),0),
      manuallyMatchedCount: manuallyMatched.length,
      manuallyMatchedAmount: manuallyMatched.reduce((s,r)=>s+r.amount26AS,0),
      missingBooksCount: missingBooks.length,
      missingBooksAmount: missingBooks.reduce((s,r)=>s+r.amount26AS,0),
    };
  }

  function getFilteredData(activeData) {
    const q = (localState.submittedQuery || "").trim().toLowerCase();
    const tab = localState.searchTab;

    let pool = activeData;
    if (q !== "") {
      pool = activeData.filter(r => {
        if (tab === "TAN") return (r.tan || "").toLowerCase().includes(q);
        if (tab === "PAN") {
          const pan = r.customerCode ? (PAN_MAP[r.customerCode] || "") : "";
          return pan.toLowerCase().includes(q);
        }
        if (tab === "Customer Name") return (r.customerName || "").toLowerCase().includes(q);
        if (tab === "Customer Code") return (r.customerCode || "").toLowerCase().includes(q);
        return false;
      });
      // Fallback: search across all fields if nothing matched
      if (pool.length === 0) {
        pool = activeData.filter(r => {
          const pan = r.customerCode ? (PAN_MAP[r.customerCode] || "") : "";
          return (
            (r.tan || "").toLowerCase().includes(q) ||
            (r.customerName || "").toLowerCase().includes(q) ||
            (r.customerCode || "").toLowerCase().includes(q) ||
            pan.toLowerCase().includes(q)
          );
        });
      }
    }

    return pool.filter(r => {
      const matchesStatus = !localState.selectedStatus || (() => {
        const s = localState.selectedStatus;
        if (s === "Pending Review" || s === "Manually Matched") return r.status === "Manually Matched";
        return r.status === s;
      })();
      return matchesStatus;
    });
  }

  function getAvailableMonths() {
    const effectiveQs = getEffectiveQuarters();
    const nums = new Set();
    for (const q of effectiveQs) { for (const m of (QUARTER_MONTHS[q]||[])) nums.add(m); }
    return Array.from(nums).sort((a,b)=>a-b).map(m => MONTH_NAMES[m-1]);
  }

  // ── Quarter label helper ─────────────────────────────────────────────
  function qLabel(q) {
    const map = { Q1:"Q1 (Apr – Jun)", Q2:"Q2 (Jul – Sep)", Q3:"Q3 (Oct – Dec)", Q4:"Q4 (Jan – Mar)" };
    return map[q] || q;
  }

  // ── KPI Cards HTML ────────────────────────────────────────────────────
  function buildKPICards(kpis, activeData) {
    const isChecker = AppState.get("userRole") === "checker";
    const sel = isChecker ? null : localState.selectedStatus;
    const selIssue = isChecker ? null : localState.selectedIssueType;

    const cards = [
      {
        key: "total", label: "Total Amount",
        iconBg: "var(--colors-grays-100, #f5f5f5)", iconColor: "var(--colors-grays-700, #414651)",
        iconSvg: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
        amount: formatCurrency(kpis.totalAmount),
        sub: "Across all records",
        badgeBg: "var(--colors-grays-100, #f5f5f5)", badgeBorder: "var(--colors-grays-200, #e9eaeb)", badgeColor: "var(--colors-grays-600, #535862)",
        badge: `${kpis.totalRecords} records`,
        activeBorder: "var(--colors-grays-500, #717680)", activeShadow: "rgba(113,118,128,0.15)",
        isActive: !isChecker && sel === "",
        onClick: "summary-kpi-total",
      },
      {
        key: "matched", label: "Auto Matched Amount",
        iconBg: "var(--colors-success-50)", iconColor: "var(--colors-success-600)",
        iconSvg: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
        amount: formatCurrency(kpis.matchedAmount),
        sub: "Fully matched records",
        badgeBg: "var(--colors-success-50)", badgeBorder: "var(--colors-success-200)", badgeColor: "var(--colors-success-700)",
        badge: `${activeData.length>0?((kpis.matchedCount/activeData.length)*100).toFixed(0):0}% · ${kpis.matchedCount}`,
        activeBorder: "var(--colors-success-500)", activeShadow: "rgba(23,178,106,0.15)",
        isActive: !isChecker && sel === "Fully Matched",
        onClick: "summary-kpi-matched",
      },
      {
        key: "missing26as", label: "Unmatched in 26AS/168",
        iconBg: "var(--colors-error-50)", iconColor: "var(--colors-error-600)",
        iconSvg: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="15" x2="15" y2="15"/></svg>`,
        amount: formatCurrency(kpis.missing26ASAmount),
        sub: "In books, absent in 26AS/168",
        badgeBg: "var(--colors-error-50)", badgeBorder: "var(--colors-error-200)", badgeColor: "var(--colors-error-700)",
        badge: `${activeData.length>0?((kpis.missing26ASCount/activeData.length)*100).toFixed(0):0}% · ${kpis.missing26ASCount}`,
        activeBorder: "var(--colors-error-500)", activeShadow: "rgba(240,68,56,0.15)",
        isActive: !isChecker && sel === "Unmatched" && (selIssue === "Missing in 26AS" || selIssue === "Missing in 26AS/168"),
        onClick: "summary-kpi-missing26as",
      },
      {
        key: "partial", label: "Partial Difference",
        iconBg: "var(--colors-warnings-50)", iconColor: "var(--colors-warnings-600)",
        iconSvg: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
        amount: formatCurrency(kpis.partialAmount),
        sub: "Total difference in partial matches",
        badgeBg: "var(--colors-warnings-50)", badgeBorder: "var(--colors-warnings-200)", badgeColor: "var(--colors-warnings-700)",
        badge: `${activeData.length>0?((kpis.partialCount/activeData.length)*100).toFixed(0):0}% · ${kpis.partialCount}`,
        activeBorder: "var(--colors-warnings-500)", activeShadow: "rgba(234,170,8,0.15)",
        isActive: !isChecker && sel === "Partial Match",
        onClick: "summary-kpi-partial",
      },
      {
        key: "manual", label: "Manually Approved",
        iconBg: "var(--colors-primary-25)", iconColor: "var(--colors-primary-600)",
        iconSvg: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
        amount: formatCurrency(kpis.manuallyMatchedAmount),
        sub: "Approved by the Checker",
        badgeBg: "var(--colors-primary-25)", badgeBorder: "var(--colors-primary-200)", badgeColor: "var(--colors-primary-700)",
        badge: `${activeData.length>0?((kpis.manuallyMatchedCount/activeData.length)*100).toFixed(0):0}% · ${kpis.manuallyMatchedCount}`,
        activeBorder: "var(--colors-primary-500)", activeShadow: "rgba(0,83,229,0.15)",
        isActive: !isChecker && (sel === "Manually Matched" || sel === "Pending Review"),
        onClick: "summary-kpi-manual",
      },
      {
        key: "missingbooks", label: "Unmatched in Books",
        iconBg: "var(--colors-warnings-50)", iconColor: "var(--colors-warnings-600)",
        iconSvg: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
        amount: formatCurrency(kpis.missingBooksAmount),
        sub: "In 26AS/168, absent in books",
        badgeBg: "var(--colors-warnings-50)", badgeBorder: "var(--colors-warnings-200)", badgeColor: "var(--colors-warnings-700)",
        badge: `${activeData.length>0?((kpis.missingBooksCount/activeData.length)*100).toFixed(0):0}% · ${kpis.missingBooksCount}`,
        activeBorder: "var(--colors-warnings-500)", activeShadow: "rgba(234,170,8,0.15)",
        isActive: !isChecker && sel === "Unmatched" && selIssue === "Missing in Books",
        onClick: "summary-kpi-missingbooks",
      },
    ];

    const gridStyle = isChecker
      ? "display:grid;grid-template-columns:repeat(3, 1fr);gap:16px;width:100%;max-width:1040px;margin:0 auto 28px"
      : "display:grid;grid-template-columns:repeat(3, 1fr);gap:12px;margin-bottom:28px";

    return `<div style="${gridStyle}">
      ${cards.map(c => {
        const isClickable = !isChecker && (c.key === "partial" || c.key === "manual");
        const activeClass = isClickable && c.isActive ? " active-"+getKPIActiveClass(c.key) : "";
        const staticClass = !isClickable ? " static" : "";
        const roleAttr = isClickable ? 'role="button" tabindex="0"' : "";
        const idAttr = isClickable ? `id="${c.onClick}"` : "";
        const inlineStyle = !isClickable ? "position:relative;cursor:default;user-select:none" : "position:relative;cursor:pointer";
        const hasDownload = isChecker
          ? ["total", "matched", "missing26as", "missingbooks", "manual", "partial"].includes(c.key)
          : ["total", "matched", "missing26as", "missingbooks"].includes(c.key);

        return `
        <div class="kpi-card${staticClass}${activeClass}" 
             ${idAttr} ${roleAttr} style="${inlineStyle}">
          <div class="kpi-card-top">
            <div style="display:flex;align-items:center;gap:8px;min-width:0">
              <div style="width:28px;height:28px;border-radius:50%;background:${c.iconBg};display:flex;align-items:center;justify-content:center;flex-shrink:0;color:${c.iconColor}">
                ${c.iconSvg}
              </div>
              <span class="kpi-card-label">${c.label}</span>
            </div>
            <span class="badge" style="background:${c.badgeBg};border-color:${c.badgeBorder};color:${c.badgeColor};flex-shrink:0">${c.badge}</span>
          </div>
          <div class="kpi-card-amount">${c.amount}</div>
          <div class="kpi-card-sub">${c.sub}</div>
          ${hasDownload ? `
            <button class="kpi-download-btn" data-download-kpi="${c.key}" data-kpi-label="${escHtml(c.label)}" title="Download ${c.label} report" aria-label="Download ${c.label}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="7 10 12 15 17 10"/>
                <line x1="12" y1="15" x2="12" y2="3"/>
              </svg>
            </button>
          ` : ""}
        </div>
      `}).join("")}
    </div>`;
  }

  function getKPIActiveClass(key) {
    const map = { total:"grays", matched:"success", missing26as:"error", partial:"warning", manual:"primary", missingbooks:"warning" };
    return map[key] || "primary";
  }

  // ── Table HTML ────────────────────────────────────────────────────────
  function buildTable(filteredData, activeData) {
    const approvedIds = AppState.get("approvedIds");
    const rejectedIds = AppState.get("rejectedIds");
    const matchedIds  = AppState.get("matchedIds");
    const totalPages  = Math.max(1, Math.ceil(filteredData.length / PAGE_SIZE));
    const safePage    = Math.min(localState.currentPage, totalPages);
    const paged       = filteredData.slice((safePage-1)*PAGE_SIZE, safePage*PAGE_SIZE);
    const searchRowHTML = `
      <div style="display:flex;align-items:center;gap:12px;margin-top:14px;width:100%">
        <div class="ai-search-container" style="flex:1;max-width:100%;margin-top:0">
          <!-- Search icon -->
          <div style="display:flex;align-items:center;color:var(--colors-grays-400, #a4a7ae);flex-shrink:0">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
          </div>

          <!-- Search input with hint text -->
        <input id="summary-search-input" class="ai-search-input" type="text"
          placeholder="Search by ${localState.searchTab} (e.g. TAN, PAN, Name, Code)..."
          value="${escHtml(localState.searchQuery)}" />

        ${localState.searchQuery ? `
          <button id="summary-search-clear" title="Clear input" style="background:transparent;border:none;cursor:pointer;color:var(--colors-grays-400, #a4a7ae);padding:4px;display:flex;align-items:center;flex-shrink:0">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        ` : ""}

        <!-- Dropdown of values TAN, PAN etc. (Pure white popped out with shadow, no icon) -->
        <div style="position:relative;flex-shrink:0">
          <button id="summary-model-picker-btn" type="button" class="ai-model-picker-btn" title="Select search category">
            <span id="summary-model-label">${localState.searchTab}</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" id="summary-model-chevron" style="transition:transform 0.15s;color:var(--colors-grays-400, #a4a7ae)"><polyline points="6 9 12 15 18 9"/></svg>
          </button>
          <div id="summary-model-dropdown-menu" style="display:none;position:absolute;right:0;top:calc(100% + 8px);background:#fff;border:1px solid var(--colors-grays-200, #e9eaeb);border-radius:12px;box-shadow:0 12px 28px rgba(0,0,0,0.12);padding:6px;min-width:160px;z-index:30">
            ${["TAN", "PAN", "Customer Name", "Customer Code"].map(tab => `
              <button type="button" class="summary-dropdown-option" data-tab="${tab}" style="width:100%;display:flex;align-items:center;padding:8px 14px;border:none;background:${localState.searchTab === tab ? "var(--colors-primary-50, #edf3fd)" : "transparent"};color:${localState.searchTab === tab ? "var(--colors-primary-700, #003289)" : "var(--colors-grays-700, #414651)"};font-family:var(--font-noto-sans);font-size:12px;font-weight:${localState.searchTab === tab ? "600" : "500"};border-radius:8px;cursor:pointer;text-align:left;transition:background 0.12s">
                <span>${tab}</span>
              </button>
            `).join("")}
          </div>
        </div>

        <!-- Search CTA at the right extreme of search field -->
        <button id="summary-search-btn" type="button" class="ai-search-cta">
          Search
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
      </div>

      <!-- Download icon OUT of the search field, right beside the search CTA (completely rounded corners) -->
      <button id="exception-download-btn" type="button" class="search-download-btn" title="Download exception records" aria-label="Download exception records">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
        </svg>
      </button>
    </div>
  `;

    let tableHTML;
    if (paged.length === 0) {
      tableHTML = `<div class="table-empty">
        <div class="table-empty-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></div>
        <p class="table-empty-title">${localState.hasSearched ? "No records match your search" : "Enter a value and hit Search"}</p>
        <p class="table-empty-desc">${localState.hasSearched
          ? `No results for "${escHtml(localState.submittedQuery)}" under ${localState.searchTab}.`
          : "Select a search type above, type a value (or leave blank for a default result set), then click Search."}</p>
      </div>`;
    } else {
      const rows = paged.map(row => {
        const pan = row.customerCode && PAN_MAP[row.customerCode] ? PAN_MAP[row.customerCode] : null;
        const isApproved = approvedIds && approvedIds.has(row.id);
        const isRejected = rejectedIds && rejectedIds.has(row.id);
        let actionsHTML;

        if (isRejected) {
          actionsHTML = `<button class="btn btn-danger btn-sm" data-action="rejected-summary" data-id="${row.id}">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
            Rejected
          </button>`;
        } else if (row.status === "Fully Matched") {
          actionsHTML = `<button class="btn-ghost" style="color:var(--colors-success-700)" data-action="view-match" data-id="${row.id}">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
            Approved
          </button>`;
        } else if (row.status === "Manually Matched" && isApproved) {
          actionsHTML = `<button class="btn-ghost" style="color:var(--colors-success-700)" data-action="view-match" data-id="${row.id}">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
            Approved
          </button>`;
        } else if (row.status === "Manually Matched") {
          actionsHTML = `<div style="display:flex;gap:6px;flex-wrap:nowrap">
            <button class="btn btn-success btn-sm" data-action="approve" data-id="${row.id}">Approve</button>
            <button class="btn btn-outline-primary btn-sm" data-action="review" data-id="${row.id}">Review</button>
          </div>`;
        } else if (isApproved) {
          actionsHTML = `<button class="btn-ghost" style="color:var(--colors-success-700)" data-action="view-match" data-id="${row.id}">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
            Submitted
          </button>`;
        } else {
          actionsHTML = `<button class="btn btn-outline-primary btn-sm" data-action="review" data-id="${row.id}">Review</button>`;
        }

        const diffClass = diffColorClass(row.difference);

        return `<tr data-row-id="${row.id}">
          <td class="col-sticky text-dark font-medium" style="left:0;width:110px;min-width:110px;max-width:110px;z-index:2;background:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(row.tan)}</td>
          <td class="col-sticky" style="left:110px;width:130px;min-width:130px;max-width:130px;font-size:12px;letter-spacing:.04em;color:var(--colors-grays-700);z-index:2;background:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
            ${pan ? escHtml(pan) : '<span style="color:var(--colors-grays-400)">—</span>'}
          </td>
          <td class="col-sticky" style="left:240px;width:160px;min-width:160px;max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;z-index:2;background:#fff">${escHtml(row.customerName)}</td>
          <td class="col-sticky font-medium" style="left:400px;width:110px;min-width:110px;max-width:110px;z-index:2;background:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
            ${row.customerCode ? escHtml(row.customerCode) : '<span style="color:var(--colors-grays-400)">—</span>'}
          </td>
          <td class="col-sticky" style="left:510px;width:110px;min-width:110px;max-width:110px;box-shadow:4px 0 8px -2px rgba(0,0,0,0.08);z-index:2;background:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
            ${row.customerRole ? `<span class="role-pill">${escHtml(row.customerRole)}</span>` : '<span style="color:var(--colors-grays-400);font-size:12px">—</span>'}
          </td>
          <td style="color:var(--colors-grays-600)">${fmtDate(row.transactionDate)}</td>
          <td>${renderIssueBadge(row.issueType)}</td>
          <td class="text-right font-medium">${formatCurrency(row.amount26AS)}</td>
          <td class="text-right font-medium">${formatCurrency(row.bookAmount)}</td>
          <td class="text-right ${diffClass}">${row.difference===0 ? "—" : formatCurrency(Math.abs(row.difference))}</td>
          <td class="col-sticky-right" style="right:130px;width:140px;min-width:140px;max-width:140px;z-index:2;background:#fff;box-shadow:-4px 0 8px -2px rgba(0,0,0,0.08);overflow:hidden">${renderStatusBadge(row.status)}</td>
          <td class="col-sticky-right" style="right:0;width:130px;min-width:130px;max-width:130px;z-index:2;background:#fff;overflow:hidden">${actionsHTML}</td>
        </tr>`;
      }).join("");

      tableHTML = `<div class="data-table-wrapper" style="max-width:100%;overflow-x:auto">
        <table class="data-table">
          <thead><tr>
            <th style="width:110px;min-width:110px;max-width:110px;position:sticky;top:0;left:0;z-index:4;background:#fff">TAN</th>
            <th style="width:130px;min-width:130px;max-width:130px;position:sticky;top:0;left:110px;z-index:4;background:#fff">PAN</th>
            <th style="width:160px;min-width:160px;max-width:160px;position:sticky;top:0;left:240px;z-index:4;background:#fff">Customer</th>
            <th style="width:110px;min-width:110px;max-width:110px;position:sticky;top:0;left:400px;z-index:4;background:#fff">Customer Code</th>
            <th style="width:110px;min-width:110px;max-width:110px;position:sticky;top:0;left:510px;z-index:4;background:#fff;box-shadow:4px 0 8px -2px rgba(0,0,0,0.08)">Customer Role</th>
            <th style="min-width:120px;position:sticky;top:0;z-index:1;background:#fff">Transaction Date</th>
            <th style="min-width:140px;position:sticky;top:0;z-index:1;background:#fff">Issue Type</th>
            <th class="text-right" style="min-width:120px;position:sticky;top:0;z-index:1;background:#fff">26AS/168 Amount</th>
            <th class="text-right" style="min-width:120px;position:sticky;top:0;z-index:1;background:#fff">Book Amount</th>
            <th class="text-right" style="min-width:110px;position:sticky;top:0;z-index:1;background:#fff">Difference</th>
            <th style="width:140px;min-width:140px;max-width:140px;position:sticky;top:0;right:130px;z-index:4;background:#fff;box-shadow:-4px 0 8px -2px rgba(0,0,0,0.08)">Status</th>
            <th style="width:130px;min-width:130px;max-width:130px;position:sticky;top:0;right:0;z-index:4;background:#fff">Actions</th>
          </tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
    }

    // Pagination
    let paginationHTML = "";
    if (filteredData.length > 0) {
      const start = (safePage-1)*PAGE_SIZE+1;
      const end = Math.min(safePage*PAGE_SIZE, filteredData.length);
      const pageNums = buildPageNums(totalPages, safePage);
      paginationHTML = `<div class="pagination">
        <span class="pagination-info">Showing <strong>${start}–${end}</strong> of <strong>${filteredData.length}</strong> records</span>
        <div class="pagination-controls">
          <button class="page-btn" id="page-prev" ${safePage===1?"disabled":""}>‹</button>
          ${pageNums}
          <button class="page-btn" id="page-next" ${safePage===totalPages?"disabled":""}>›</button>
        </div>
      </div>`;
    }

    return { searchRowHTML, tableHTML, paginationHTML };
  }

  function buildPageNums(total, current) {
    const pages = [];
    for (let i=1; i<=total; i++) {
      if (i===1 || i===total || Math.abs(i-current)<=1) pages.push(i);
    }
    let result = "";
    let prev = null;
    for (const p of pages) {
      if (prev !== null && p - prev > 1) result += `<span class="page-ellipsis">…</span>`;
      result += `<button class="page-btn${p===current?" active":""}" data-page="${p}">${p}</button>`;
      prev = p;
    }
    return result;
  }

  // ── Financial Year dropdown HTML ──────────────────────────────────────
  function buildFYDropdownHTML(alignRight = true) {
    const alignStyle = alignRight ? "right:0;left:auto" : "left:0;right:auto";
    return `
      <div style="position:relative">
        <button id="fy-dropdown-btn" type="button" style="display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 14px;background:var(--card);border:1px solid var(--colors-grays-300);border-radius:var(--radius-button);font-family:var(--font-noto-sans);font-size:12px;font-weight:500;color:var(--colors-grays-700);cursor:pointer;white-space:nowrap;transition:all .12s">
          <span style="width:6px;height:6px;border-radius:50%;background:var(--colors-primary-400)"></span>
          FY ${escHtml(localState.selectedFinancialYear)}
          <svg width="14" height="14" id="fy-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="transition:transform .15s;flex-shrink:0"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        <div id="fy-dropdown" class="dropdown-menu" style="display:none;min-width:150px;${alignStyle}">
          <button type="button" class="dropdown-item${localState.selectedFinancialYear === '2025-2026' ? ' active' : ''}" data-fy="2025-2026">
            FY 2025-2026
          </button>
          <button type="button" class="dropdown-item${localState.selectedFinancialYear === '2026-2027' ? ' active' : ''}" data-fy="2026-2027">
            FY 2026-2027
          </button>
        </div>
      </div>
    `;
  }

  // ── Quarter dropdown HTML ────────────────────────────────────────────
  function buildQuarterDropdown() {
    const selected = localState.selectedQuarters;
    const opts = ["All","Q1","Q2","Q3","Q4"].map(q => {
      const isSelected = selected.includes(q);
      const lbl = q === "All" ? "All Quarters" : qLabel(q);
      return `<button class="dropdown-item${isSelected?" active":""}" data-quarter="${q}">
        <span class="checkbox-box${isSelected?" checked":""}">
          ${isSelected ? `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>` : ""}
        </span>
        ${lbl}
      </button>`;
    }).join("");
    return `${opts}
      <div style="padding:8px 4px 4px;border-top:1px solid var(--colors-grays-100);margin-top:4px">
        <button id="quarter-filter-apply" style="width:100%;padding:9px 12px;background:var(--colors-primary-600);border:none;border-radius:6px;cursor:pointer;font-family:var(--font-noto-sans);font-size:12px;font-weight:600;color:#fff">Filter</button>
      </div>`;
  }

  // ── Main HTML ─────────────────────────────────────────────────────────
  function buildHTML() {
    const activeData   = getActiveData();
    const kpis         = computeKPIs(activeData);
    const filteredData = getFilteredData(activeData);
    const recoState    = AppState.get("recoState");
    const userRole     = AppState.get("userRole") || "maker";
    const financialYears = AppState.get("uploadMeta").financialYears;
    const fy = financialYears ? financialYears[0] : "2026-27";
    const qText = localState.selectedQuarters.includes("All") ? "All Quarters" :
      localState.selectedQuarters.map(qLabel).join(", ");

    const { searchRowHTML, tableHTML, paginationHTML } = buildTable(filteredData, activeData);

    const quarterBtnLabel = localState.selectedQuarters.includes("All") ? "All Quarters" :
      localState.selectedQuarters.length === 1 ? localState.selectedQuarters[0] :
      `${localState.selectedQuarters.length} quarters`;

    return `
    <div style="min-height:100vh;background:#fff;font-family:var(--font-noto-sans)">
      <!-- Header -->
      <header style="background:var(--card);border-bottom:1px solid var(--colors-grays-200);padding:0 28px;height:64px;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:20">
        <div style="display:flex;align-items:center;gap:10px">
          <div style="width:30px;height:30px;border-radius:8px;background:var(--colors-primary-500);display:flex;align-items:center;justify-content:center">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          </div>
          <h1 style="font-size:var(--text-lg);font-weight:600;color:var(--colors-grays-900);margin:0">Reconciliation Automation Engine</h1>
        </div>

        <!-- 2 Toggle Structure: 1. Maker / 2. Checker -->
        <div class="header-role-toggle" style="display:inline-flex;align-items:center;background:var(--colors-grays-100, #f5f5f5);border:1px solid var(--colors-grays-200, #e9eaeb);border-radius:9999px;padding:3px;gap:2px">
          <button id="role-toggle-maker" type="button" class="role-btn ${userRole === 'maker' ? 'active' : ''}" style="padding:6px 18px;border-radius:9999px;border:none;font-family:var(--font-noto-sans);font-size:12px;font-weight:600;cursor:pointer;transition:all 0.15s;${userRole === 'maker' ? 'background:#fff;color:var(--colors-primary-700, #003289);box-shadow:0 1px 3px rgba(0,0,0,0.1);' : 'background:transparent;color:var(--colors-grays-500, #717680);'}">
            1. Maker
          </button>
          <button id="role-toggle-checker" type="button" class="role-btn ${userRole === 'checker' ? 'active' : ''}" style="padding:6px 18px;border-radius:9999px;border:none;font-family:var(--font-noto-sans);font-size:12px;font-weight:600;cursor:pointer;transition:all 0.15s;${userRole === 'checker' ? 'background:#fff;color:var(--colors-primary-700, #003289);box-shadow:0 1px 3px rgba(0,0,0,0.1);' : 'background:transparent;color:var(--colors-grays-500, #717680);'}">
            2. Checker
          </button>
        </div>

        <div style="display:flex;align-items:center;gap:12px">
          ${recoState === "loading" ? `
          <button class="reco-indicator" id="reco-indicator-btn" title="Reconciliation in progress — click to view">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" class="anim-reco-spin" style="flex-shrink:0">
              <circle cx="7" cy="7" r="5.5" stroke="var(--colors-primary-300)" stroke-width="2"/>
              <path d="M7 1.5A5.5 5.5 0 0 1 12.5 7" stroke="var(--colors-primary-600)" stroke-width="2" stroke-linecap="round"/>
            </svg>
            Reconciling…
          </button>` : ""}
          <div id="notif-wrapper"></div>
        </div>
      </header>

      <main style="${userRole === 'checker' ? 'max-width:1080px;margin:0 auto;padding:48px 32px;display:flex;flex-direction:column;align-items:center;box-sizing:border-box' : 'padding:32px'}">
        ${userRole === "checker" ? `
        <!-- Checker Center-Aligned Viewing Period & Controls -->
        <div style="text-align:center;margin-bottom:28px;width:100%">
          <p style="font-size:12px;font-weight:600;color:var(--colors-grays-500);margin:0 0 6px;text-transform:uppercase;letter-spacing:.08em">Viewing period</p>
          <p style="font-size:26px;font-weight:700;color:var(--colors-primary-600);margin:0 0 16px;line-height:1.2">
            FY ${escHtml(localState.selectedFinancialYear)}
            <span style="display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--colors-primary-300);margin:0 10px 4px;vertical-align:middle"></span>
            ${escHtml(qText)}
          </p>
          <!-- Period dropdowns centered -->
          <div style="display:inline-flex;align-items:center;justify-content:center;gap:12px;margin-bottom:14px">
            ${buildFYDropdownHTML(false)}
            <div style="position:relative">
              <button id="quarter-dropdown-btn" style="display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 14px;background:var(--card);border:1px solid var(--colors-grays-300);border-radius:var(--radius-button);font-family:var(--font-noto-sans);font-size:12px;font-weight:500;color:var(--colors-grays-700);cursor:pointer;white-space:nowrap;transition:all .12s">
                <span style="width:6px;height:6px;border-radius:50%;background:var(--colors-primary-400)"></span>
                ${escHtml(quarterBtnLabel)}
                <svg width="14" height="14" id="quarter-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="transition:transform .15s;flex-shrink:0"><polyline points="6 9 12 15 18 9"/></svg>
              </button>
              <div id="quarter-dropdown" class="dropdown-menu" style="display:none;min-width:180px;left:50%;transform:translateX(-50%)">
                ${buildQuarterDropdown()}
              </div>
            </div>
          </div>
          <!-- Book values last updated centered -->
          <div style="display:flex;align-items:center;justify-content:center;gap:8px">
            <p style="font-size:13px;font-weight:500;color:var(--colors-grays-500);margin:0;display:inline-flex;align-items:center;gap:6px">
              Last Updated Date <span>(GCP Data):</span>
              <span style="color:var(--colors-primary-600);font-weight:600" id="book-date">${escHtml(localState.bookDate)}</span>
              <button id="refresh-book-date" title="Refresh" style="display:inline-flex;align-items:center;background:transparent;border:none;padding:0;cursor:pointer;line-height:0">
                <svg id="refresh-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--colors-grays-400)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"${localState.refreshing?" class='anim-spin'":""}>
                  <polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
                </svg>
              </button>
            </p>
          </div>
        </div>
        ` : `
        <!-- Maker normal header layout -->
        <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin-bottom:20px">
          <div>
            <p style="font-size:12px;font-weight:500;color:var(--colors-grays-500);margin:0 0 4px;text-transform:uppercase;letter-spacing:.06em">Viewing period</p>
            <p style="font-size:22px;font-weight:600;color:var(--colors-primary-600);margin:0;line-height:1.2">
              FY ${escHtml(localState.selectedFinancialYear)}
              <span style="display:inline-block;width:5px;height:5px;border-radius:50%;background:var(--colors-primary-300);margin:0 10px 3px;vertical-align:middle"></span>
              ${escHtml(qText)}
            </p>
          </div>
          <!-- Financial Year + Quarter filters -->
          <div style="display:flex;align-items:center;gap:12px;flex-shrink:0">
            ${buildFYDropdownHTML(true)}
            <div style="position:relative">
              <button id="quarter-dropdown-btn" style="display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 14px;background:var(--card);border:1px solid var(--colors-grays-300);border-radius:var(--radius-button);font-family:var(--font-noto-sans);font-size:12px;font-weight:500;color:var(--colors-grays-700);cursor:pointer;white-space:nowrap;transition:all .12s">
                <span style="width:6px;height:6px;border-radius:50%;background:var(--colors-primary-400)"></span>
                ${escHtml(quarterBtnLabel)}
                <svg width="14" height="14" id="quarter-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="transition:transform .15s;flex-shrink:0"><polyline points="6 9 12 15 18 9"/></svg>
              </button>
              <div id="quarter-dropdown" class="dropdown-menu" style="display:none;min-width:180px;right:0;left:auto">
                ${buildQuarterDropdown()}
              </div>
            </div>
          </div>
        </div>

        <!-- Book values last updated -->
        <div style="display:flex;align-items:center;gap:8px;margin:-8px 0 20px">
          <p style="font-size:14px;font-weight:600;color:var(--colors-grays-500);margin:0;display:inline-flex;align-items:center;gap:6px">
            Last Updated Date <span>(GCP Data):</span>
            <span style="color:var(--colors-primary-600)" id="book-date">${escHtml(localState.bookDate)}</span>
            <button id="refresh-book-date" title="Refresh" style="display:inline-flex;align-items:center;background:transparent;border:none;padding:0;cursor:pointer;line-height:0">
              <svg id="refresh-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--colors-grays-400)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"${localState.refreshing?" class='anim-spin'":""}>
                <polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
              </svg>
            </button>
          </p>
        </div>
        `}

        <!-- KPI Cards -->
        ${buildKPICards(kpis, activeData)}

        ${userRole !== "checker" ? `
        <!-- Exception Management Table (Maker view) -->
        <div class="card" style="border-radius:20px">
          <div style="padding:16px 24px;border-bottom:1px solid var(--colors-grays-200)">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">
              <div>
                <h2 style="font-size:var(--text-lg);font-weight:600;color:var(--colors-grays-900);margin:0">Exception Management</h2>
                <p style="font-size:12px;color:var(--colors-grays-500);margin:2px 0 0">
                  ${localState.hasSearched ? `${filteredData.length} result${filteredData.length!==1?"s":""} found` : "Search to view records"}
                </p>
              </div>
            </div>
            ${searchRowHTML}
          </div>
          ${tableHTML}
          ${paginationHTML}
        </div>
        ` : ""}
      </main>

      <!-- Exception Modal -->
      <div id="exception-modal" class="modal-backdrop" style="display:none"></div>
      <!-- Reject Modal -->
      <div id="reject-modal" class="modal-backdrop" style="display:none"></div>
      <!-- Rejected Summary Modal -->
      <div id="rejected-summary-modal" class="modal-backdrop" style="display:none"></div>
    </div>`;
  }

  // ── Event binding ──────────────────────────────────────────────────
  function bindEvents() {
    // Role toggles
    const makerToggle = document.getElementById("role-toggle-maker");
    if (makerToggle) {
      makerToggle.addEventListener("click", () => {
        if (AppState.get("userRole") !== "maker") {
          AppState.set("userRole", "maker");
          render();
        }
      });
    }
    const checkerToggle = document.getElementById("role-toggle-checker");
    if (checkerToggle) {
      checkerToggle.addEventListener("click", () => {
        AppState.set("userRole", "checker");
        AppState.navigate("queue");
      });
    }

    // Header buttons
    const recoBtn = document.getElementById("reco-indicator-btn");
    if (recoBtn) recoBtn.addEventListener("click", () => AppState.navigate("upload"));

    // Refresh book date
    const refreshBtn = document.getElementById("refresh-book-date");
    if (refreshBtn) {
      refreshBtn.addEventListener("click", () => {
        if (localState.refreshing) return;
        localState.refreshing = true;
        const icon = document.getElementById("refresh-icon");
        if (icon) icon.classList.add("anim-spin");
        setTimeout(() => {
          localState.refreshing = false;
          const updatedDate = formatGcpDate(new Date());
          localState.bookDate = updatedDate;
          const dateEl = document.getElementById("book-date");
          if (dateEl) dateEl.textContent = updatedDate;
          if (icon) icon.classList.remove("anim-spin");
        }, 1800);
      });
    }

    // Financial Year dropdown
    const fyBtn = document.getElementById("fy-dropdown-btn");
    const fyDrop = document.getElementById("fy-dropdown");
    const fyChev = document.getElementById("fy-chevron");
    if (fyBtn && fyDrop) {
      fyBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = fyDrop.style.display !== "none";
        fyDrop.style.display = open ? "none" : "block";
        if (fyChev) fyChev.style.transform = open ? "" : "rotate(180deg)";
        const qDropEl = document.getElementById("quarter-dropdown");
        const qChevEl = document.getElementById("quarter-chevron");
        if (qDropEl) {
          qDropEl.style.display = "none";
          if (qChevEl) qChevEl.style.transform = "";
        }
      });

      fyDrop.querySelectorAll("[data-fy]").forEach(opt => {
        opt.addEventListener("click", (e) => {
          e.stopPropagation();
          localState.selectedFinancialYear = opt.getAttribute("data-fy");
          localState.currentPage = 1;
          fyDrop.style.display = "none";
          if (fyChev) fyChev.style.transform = "";
          render();
        });
      });

      document.addEventListener("click", (e) => {
        if (fyBtn && !fyBtn.contains(e.target) && fyDrop && !fyDrop.contains(e.target)) {
          fyDrop.style.display = "none";
          if (fyChev) fyChev.style.transform = "";
        }
      });
    }

    // Quarter dropdown
    const qBtn = document.getElementById("quarter-dropdown-btn");
    const qDrop = document.getElementById("quarter-dropdown");
    const qChev = document.getElementById("quarter-chevron");
    if (qBtn && qDrop) {
      qBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = qDrop.style.display !== "none";
        qDrop.style.display = open ? "none" : "block";
        if (qChev) qChev.style.transform = open ? "" : "rotate(180deg)";
        if (fyDrop) {
          fyDrop.style.display = "none";
          if (fyChev) fyChev.style.transform = "";
        }
      });

      qDrop.querySelectorAll("[data-quarter]").forEach(btn => {
        btn.addEventListener("click", () => {
          const q = btn.dataset.quarter;
          if (q === "All") {
            localState.selectedQuarters = ["All"];
          } else {
            const without = localState.selectedQuarters.filter(x => x !== "All");
            if (without.includes(q)) {
              const next = without.filter(x => x !== q);
              localState.selectedQuarters = next.length === 0 ? ["All"] : next;
            } else {
              localState.selectedQuarters = [...without, q];
            }
          }
          localState.currentPage = 1;
          localState.selectedMonth = "";
          qDrop.innerHTML = buildQuarterDropdown();
          rebindQuarterDropdown(qDrop);
        });
      });

      document.getElementById("quarter-filter-apply")?.addEventListener("click", () => {
        qDrop.style.display = "none";
        if (qChev) qChev.style.transform = "";
        render();
      });

      document.addEventListener("click", (e) => {
        if (qBtn && !qBtn.contains(e.target) && qDrop && !qDrop.contains(e.target)) {
          qDrop.style.display = "none";
          if (qChev) qChev.style.transform = "";
        }
      }, { once: false });
    }

    // KPI Cards: Partial Difference & Manually Matched are clickable in Maker view
    if (AppState.get("userRole") !== "checker") {
      const partialEl = document.getElementById("summary-kpi-partial");
      if (partialEl) partialEl.addEventListener("click", () => toggleKPIFilter("partial"));
      const manualEl = document.getElementById("summary-kpi-manual");
      if (manualEl) manualEl.addEventListener("click", () => toggleKPIFilter("manual"));
    }

    // KPI Download Buttons
    document.querySelectorAll(".kpi-download-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        e.preventDefault();
        const kpiKey = btn.getAttribute("data-download-kpi");
        const label = btn.getAttribute("data-kpi-label") || kpiKey;
        downloadKPICSV(kpiKey, label);
      });
    });

    // Exception Management Download Button
    const expDownloadBtn = document.getElementById("exception-download-btn");
    if (expDownloadBtn) {
      expDownloadBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        e.preventDefault();
        downloadExceptionRecordsCSV();
      });
    }

    // Model picker dropdown inside AI search field
    const modelBtn = document.getElementById("summary-model-picker-btn");
    const modelMenu = document.getElementById("summary-model-dropdown-menu");
    const modelChevron = document.getElementById("summary-model-chevron");
    if (modelBtn && modelMenu) {
      modelBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const isOpen = modelMenu.style.display !== "none";
        modelMenu.style.display = isOpen ? "none" : "block";
        if (modelChevron) modelChevron.style.transform = isOpen ? "" : "rotate(180deg)";
      });

      modelMenu.querySelectorAll(".summary-dropdown-option").forEach(opt => {
        opt.addEventListener("click", (e) => {
          e.stopPropagation();
          const tab = opt.getAttribute("data-tab");
          if (tab) {
            localState.searchTab = tab;
            render();
            const input = document.getElementById("summary-search-input");
            if (input) input.focus();
          }
        });
      });

      document.addEventListener("click", (e) => {
        if (modelBtn && !modelBtn.contains(e.target) && modelMenu && !modelMenu.contains(e.target)) {
          modelMenu.style.display = "none";
          if (modelChevron) modelChevron.style.transform = "";
        }
      });
    }

    // Search input
    const searchInput = document.getElementById("summary-search-input");
    if (searchInput) {
      searchInput.addEventListener("input", e => { localState.searchQuery = e.target.value; });
      searchInput.addEventListener("keydown", e => { if (e.key === "Enter") executeSearch(); });
    }
    const searchClear = document.getElementById("summary-search-clear");
    if (searchClear) {
      searchClear.addEventListener("click", () => {
        localState.searchQuery = "";
        localState.submittedQuery = "";
        localState.currentPage = 1;
        render();
        const input = document.getElementById("summary-search-input");
        if (input) input.focus();
      });
    }
    const searchBtn = document.getElementById("summary-search-btn");
    if (searchBtn) searchBtn.addEventListener("click", executeSearch);

    // Table row actions (delegated)
    const root = document.getElementById("screen-root");
    if (root) {
      root.addEventListener("click", handleTableAction);
    }

    // Pagination
    document.getElementById("page-prev")?.addEventListener("click", () => {
      if (localState.currentPage > 1) { localState.currentPage--; render(); }
    });
    document.getElementById("page-next")?.addEventListener("click", () => {
      const activeData = getActiveData();
      const filtered = getFilteredData(activeData);
      const total = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
      if (localState.currentPage < total) { localState.currentPage++; render(); }
    });
    document.querySelectorAll(".page-btn[data-page]").forEach(btn => {
      btn.addEventListener("click", () => {
        localState.currentPage = parseInt(btn.dataset.page);
        render();
      });
    });

    // Row hover
    document.querySelectorAll("tbody tr[data-row-id]").forEach(tr => {
      tr.addEventListener("mouseenter", () => {
        tr.querySelectorAll(".col-sticky").forEach(td => td.style.background = "var(--colors-grays-50)");
      });
      tr.addEventListener("mouseleave", () => {
        tr.querySelectorAll(".col-sticky").forEach(td => td.style.background = "#fff");
      });
    });
  }

  function rebindQuarterDropdown(qDrop) {
    qDrop.querySelectorAll("[data-quarter]").forEach(btn => {
      btn.addEventListener("click", () => {
        const q = btn.dataset.quarter;
        if (q === "All") {
          localState.selectedQuarters = ["All"];
        } else {
          const without = localState.selectedQuarters.filter(x => x !== "All");
          if (without.includes(q)) {
            const next = without.filter(x => x !== q);
            localState.selectedQuarters = next.length === 0 ? ["All"] : next;
          } else {
            localState.selectedQuarters = [...without, q];
          }
        }
        localState.currentPage = 1;
        localState.selectedMonth = "";
        qDrop.innerHTML = buildQuarterDropdown();
        rebindQuarterDropdown(qDrop);
      });
    });
    document.getElementById("quarter-filter-apply")?.addEventListener("click", () => {
      const qBtn = document.getElementById("quarter-dropdown-btn");
      const qChev = document.getElementById("quarter-chevron");
      qDrop.style.display = "none";
      if (qChev) qChev.style.transform = "";
      render();
    });
  }

  function executeSearch() {
    localState.submittedQuery = localState.searchQuery.trim();
    localState.hasSearched = true;
    localState.currentPage = 1;
    render();
    const searchInput = document.getElementById("summary-search-input");
    if (searchInput) {
      searchInput.focus();
      const len = searchInput.value.length;
      searchInput.setSelectionRange(len, len);
    }
  }

  // ── Download Exception Management Records CSV ────────────────────────
  function downloadExceptionRecordsCSV() {
    const activeData = getActiveData();
    let records = getFilteredData(activeData);
    if (!records || records.length === 0) {
      records = activeData.filter(r => r.status === "Partial Match");
    }
    if (!records || records.length === 0) {
      records = activeData;
    }

    const headers = [
      "Record ID",
      "TAN",
      "PAN",
      "Customer Name",
      "Customer Code",
      "Customer Role",
      "Transaction Date",
      "Issue Type",
      "26AS Amount",
      "Book Amount",
      "Difference",
      "Status",
      "Quarter"
    ];

    const rows = [headers];
    records.forEach(r => {
      const pan = (typeof PAN_MAP !== "undefined" && r.customerCode && PAN_MAP[r.customerCode]) ? PAN_MAP[r.customerCode] : "";
      rows.push([
        r.id || "",
        r.tan || "",
        pan,
        r.customerName || "",
        r.customerCode || "",
        r.customerRole || "",
        r.transactionDate || "",
        r.issueType || "—",
        r.amount26AS != null ? r.amount26AS : 0,
        r.bookAmount != null ? r.bookAmount : 0,
        r.difference != null ? r.difference : 0,
        r.status || "",
        r.quarter || ""
      ]);
    });

    const fy = (localState.selectedFinancialYear || "2025-26").replace(/[^a-z0-9]/g, "_");
    downloadCSV(`exception_management_${fy}_report.csv`, rows);
  }

  // ── Download KPI CSV Report ──────────────────────────────────────────
  function downloadKPICSV(kpiKey, label) {
    const activeData = getActiveData();
    let records = [];
    if (kpiKey === "total") {
      records = activeData;
    } else if (kpiKey === "matched") {
      records = activeData.filter(r => r.status === "Fully Matched");
    } else if (kpiKey === "missing26as") {
      records = activeData.filter(r => r.status === "Unmatched" && (r.issueType === "Missing in 26AS" || r.issueType === "Missing in 26AS/168"));
    } else if (kpiKey === "missingbooks") {
      records = activeData.filter(r => r.status === "Unmatched" && r.issueType === "Missing in Books");
    } else if (kpiKey === "manual") {
      records = activeData.filter(r => r.status === "Manually Matched");
    } else if (kpiKey === "partial") {
      records = activeData.filter(r => r.status === "Partial Match");
    }

    const headers = [
      "Record ID",
      "TAN",
      "PAN",
      "Customer Name",
      "Customer Code",
      "Customer Role",
      "Transaction Date",
      "Issue Type",
      "26AS Amount",
      "Book Amount",
      "Difference",
      "Status",
      "Quarter"
    ];

    const rows = [headers];
    records.forEach(r => {
      const pan = (typeof PAN_MAP !== "undefined" && r.customerCode && PAN_MAP[r.customerCode]) ? PAN_MAP[r.customerCode] : "";
      rows.push([
        r.id || "",
        r.tan || "",
        pan,
        r.customerName || "",
        r.customerCode || "",
        r.customerRole || "",
        r.transactionDate || "",
        r.issueType || "—",
        r.amount26AS != null ? r.amount26AS : 0,
        r.bookAmount != null ? r.bookAmount : 0,
        r.difference != null ? r.difference : 0,
        r.status || "",
        r.quarter || ""
      ]);
    });

    const safeLabel = (label || kpiKey).toLowerCase().replace(/[^a-z0-9]/g, "_");
    const fy = (localState.selectedFinancialYear || "2025-26").replace(/[^a-z0-9]/g, "_");
    const filename = `${safeLabel}_${fy}_report.csv`;

    downloadCSV(filename, rows);
  }

  // ── KPI filter toggle ────────────────────────────────────────────────
  function toggleKPIFilter(key) {
    const sel = localState.selectedStatus;
    const selI = localState.selectedIssueType;
    if (key === "total") {
      localState.selectedStatus = "";
      localState.selectedIssueType = "";
    } else if (key === "matched") {
      localState.selectedStatus = sel === "Fully Matched" ? "" : "Fully Matched";
      localState.selectedIssueType = "";
    } else if (key === "missing26as") {
      if (sel === "Unmatched" && (selI === "Missing in 26AS" || selI === "Missing in 26AS/168")) {
        localState.selectedStatus = "All"; localState.selectedIssueType = "";
      } else {
        localState.selectedStatus = "Unmatched"; localState.selectedIssueType = "Missing in 26AS/168";
      }
    } else if (key === "partial") {
      localState.selectedStatus = sel === "Partial Match" ? "" : "Partial Match";
      localState.selectedIssueType = "";
    } else if (key === "manual") {
      localState.selectedStatus = (sel === "Manually Matched" || sel === "Pending Review") ? "" : "Manually Matched";
      localState.selectedIssueType = "";
    } else if (key === "missingbooks") {
      if (sel === "Unmatched" && selI === "Missing in Books") {
        localState.selectedStatus = ""; localState.selectedIssueType = "";
      } else {
        localState.selectedStatus = "Unmatched"; localState.selectedIssueType = "Missing in Books";
      }
    }
    localState.currentPage = 1;
    render();
  }

  // ── Table action handler (delegated) ─────────────────────────────────
  function handleTableAction(e) {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const action = btn.dataset.action;
    const id = btn.dataset.id;

    const activeData = getActiveData();
    const row = activeData.find(r => r.id === id) || MOCK_DATA_ALL.find(r => r.id === id);
    if (!row && action !== "exception-submit" && action !== "reject-submit") return;

    if (action === "review") {
      AppState.raw().selectedTransaction = row;
      AppState.navigate("comparison");
    } else if (action === "approve") {
      AppState.handleApprove(id);
      if (row) {
        AppState.raw().viewingMatchRecord = row;
        AppState.raw().matchSummaryHeaderTitle = "Approved";
        AppState.navigate("matchSummary");
      }
    } else if (action === "view-match") {
      const matchRow = activeData.find(r => r.id === id) || MOCK_DATA_ALL.find(r => r.id === id);
      if (matchRow) {
        AppState.raw().viewingMatchRecord = matchRow;
        AppState.raw().matchSummaryHeaderTitle = "Approved";
        AppState.navigate("matchSummary");
      }
    } else if (action === "exception") {
      showExceptionModal(row);
    } else if (action === "rejected-summary") {
      showRejectedSummaryModal(row);
    }
  }

  // ── Modals ──────────────────────────────────────────────────────────
  function showExceptionModal(record) {
    const modal = document.getElementById("exception-modal");
    if (!modal) return;
    let remarks = "";
    modal.style.display = "flex";
    modal.innerHTML = `
      <div class="modal-dialog" onclick="event.stopPropagation()">
        <div class="modal-header">
          <div style="display:flex;align-items:center;gap:12px">
            <div class="modal-header-icon modal-header-icon-warning" style="width:36px;height:36px;margin:0">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--colors-warnings-600)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            </div>
            <div>
              <h2 style="font-size:var(--text-lg);font-weight:600;color:var(--colors-grays-900);margin:0">Send for Exception</h2>
              <p style="font-size:12px;color:var(--colors-grays-500);margin:2px 0 0">Escalate this record to the Taxation Team</p>
            </div>
          </div>
          <button class="btn-icon-sm" id="exc-close"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
        </div>
        <div class="modal-body" style="padding-top:16px;padding-bottom:0">
          <div style="background:var(--colors-grays-50);border:1px solid var(--colors-grays-200);border-radius:8px;padding:14px 16px">
            ${[["Customer",record.customerName],["TAN",record.tan],["26AS/168 Amount",formatCurrency(record.amount26AS)],["Book Amount",formatCurrency(record.bookAmount)],["Difference",record.difference===0?"—":formatCurrency(Math.abs(record.difference))]].map(([l,v])=>`
              <div class="detail-row"><span class="detail-row-label">${l}</span><span class="detail-row-value">${escHtml(String(v))}</span></div>
            `).join("")}
          </div>
          <div style="margin-top:16px">
            <label class="form-label form-label-required">Remark</label>
            <textarea id="exc-remarks" class="textarea-field" rows="3" placeholder="Describe the remark…"></textarea>
          </div>
        </div>
        <div class="modal-footer" style="border-top:none;padding-top:12px">
          <button class="btn btn-secondary" id="exc-cancel">Cancel</button>
          <button class="btn btn-warning" id="exc-submit" disabled>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            Send for Exception
          </button>
        </div>
      </div>`;

    modal.onclick = e => { if (e.target === modal) closeExceptionModal(); };
    document.getElementById("exc-close")?.addEventListener("click", closeExceptionModal);
    document.getElementById("exc-cancel")?.addEventListener("click", closeExceptionModal);
    const textarea = document.getElementById("exc-remarks");
    const submitBtn = document.getElementById("exc-submit");
    textarea?.addEventListener("input", e => {
      remarks = e.target.value;
      submitBtn.disabled = !remarks.trim();
      submitBtn.style.opacity = remarks.trim() ? "1" : "0.5";
    });
    submitBtn?.addEventListener("click", () => {
      AppState.handleReject(record.id);
      closeExceptionModal();
      render();
    });
  }

  function closeExceptionModal() {
    const modal = document.getElementById("exception-modal");
    if (modal) modal.style.display = "none";
  }

  function showRejectedSummaryModal(record) {
    if (!record) return;
    const modal = document.getElementById("rejected-summary-modal");
    if (!modal) return;
    modal.style.display = "flex";
    modal.innerHTML = `
      <div class="modal-dialog" onclick="event.stopPropagation()">
        <div class="modal-header">
          <h2 style="font-size:var(--text-lg);font-weight:600;color:var(--colors-grays-900);margin:0">Exception Summary</h2>
          <button class="btn-icon-sm" id="rej-sum-close"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
        </div>
        <div class="modal-body">
          <div style="background:var(--colors-error-50);border:1px solid var(--colors-error-200);border-radius:8px;padding:14px 16px">
            ${[["Customer",record.customerName],["TAN",record.tan],["26AS/168 Amount",formatCurrency(record.amount26AS)],["Book Amount",formatCurrency(record.bookAmount)],["Status","Sent for Exception"]].map(([l,v])=>`
              <div class="detail-row"><span class="detail-row-label" style="color:var(--colors-error-700)">${l}</span><span class="detail-row-value">${escHtml(String(v))}</span></div>
            `).join("")}
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" id="rej-sum-close2">Close</button>
        </div>
      </div>`;
    modal.onclick = e => { if (e.target === modal) modal.style.display = "none"; };
    document.getElementById("rej-sum-close")?.addEventListener("click", () => modal.style.display = "none");
    document.getElementById("rej-sum-close2")?.addEventListener("click", () => modal.style.display = "none");
  }

  // ── Listen for state changes to re-render ────────────────────────────
  AppState.on("change:approvedIds", () => {
    if (AppState.get("screen") === "summary") render();
  });
  AppState.on("change:rejectedIds", () => {
    if (AppState.get("screen") === "summary") render();
  });
  AppState.on("change:matchedIds", () => {
    if (AppState.get("screen") === "summary") render();
  });
  AppState.on("change:recoState", () => {
    if (AppState.get("screen") === "summary") render();
  });
  AppState.on("change:userRole", () => {
    if (AppState.get("screen") === "summary") render();
  });

  return { render };
})();
