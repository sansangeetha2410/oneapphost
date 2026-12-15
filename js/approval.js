/**
 * approval.js — ApprovalScreen: Checker Dual-Control Approval Queue
 * 1:1 Port of ApprovalScreen.tsx
 */

const ApprovalPage = (() => {
  let localState = {
    selectedIds: new Set(),
    showApproveModal: null, // record object or null
    showRejectModal: null,  // record object or null
    rejectRemarks: "",
    filterStatus: "Pending Review", // Pending Review | Approved | Exceptions | All Records
  };

  function render() {
    const root = document.getElementById("screen-root");
    if (!root) return;
    root.innerHTML = buildHTML();
    bindEvents();
  }

  function getRecordsForApproval() {
    const matchedIds  = AppState.get("matchedIds");
    const approvedIds = AppState.get("approvedIds");
    const rejectedIds = AppState.get("rejectedIds");

    return MOCK_DATA_ALL.map((r) => {
      const isMatched  = matchedIds.has(r.id);
      const isApproved = approvedIds.has(r.id);
      const isRejected = rejectedIds.has(r.id);
      let checkerStatus = "Pending Review";
      if (isRejected) checkerStatus = "Exceptions";
      else if (isApproved) checkerStatus = "Approved";
      else if (isMatched) checkerStatus = "Pending Review";
      else if (r.status === "Fully Matched") checkerStatus = "Approved";
      return { ...r, checkerStatus };
    });
  }

  function buildHTML() {
    const F = "var(--font-noto-sans, sans-serif)";
    const allRecords = getRecordsForApproval();

    const pendingList = allRecords.filter((r) => r.checkerStatus === "Pending Review");
    const approvedList = allRecords.filter((r) => r.checkerStatus === "Approved");
    const exceptionList = allRecords.filter((r) => r.checkerStatus === "Exceptions");

    const pendingTotal = pendingList.reduce((s, r) => s + r.amount26AS, 0);
    const approvedTotal = approvedList.reduce((s, r) => s + r.amount26AS, 0);

    const filteredRecords = allRecords.filter((r) => {
      if (localState.filterStatus === "All Records") return true;
      return r.checkerStatus === localState.filterStatus;
    });

    const filterTabs = ["Pending Review", "Approved", "Exceptions", "All Records"];

    return `
    <div style="min-height:100vh;background:var(--colors-grays-50, #fafafa);font-family:${F};max-width:100%;overflow-x:hidden">

      <!-- Header -->
      <header style="background:var(--card, #fff);border-bottom:1px solid var(--colors-grays-200, #e9eaeb);padding:0 32px;position:sticky;top:0;z-index:20">
        <div style="max-width:1280px;width:100%;box-sizing:border-box;margin:0 auto;padding:14px 0;display:flex;align-items:center;justify-content:space-between;gap:16px">
          <div>
            <button id="app-back-btn" style="display:inline-flex;align-items:center;gap:6px;background:transparent;color:var(--colors-grays-600, #535862);border:none;padding:0 0 10px;font-family:${F};font-size:12px;font-weight:500;cursor:pointer">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
              Back to Dashboard
            </button>
            <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px">
              <span style="font-size:12px;color:var(--colors-grays-400, #a4a7ae)">Reconciliation Automation Engine</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--colors-grays-300, #d5d7da)" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
              <span style="font-size:12px;font-weight:500;color:var(--colors-grays-700, #414651)">Dual-Control Approval Queue</span>
            </div>
            <h1 style="font-size:24px;font-weight:600;color:var(--colors-grays-900, #181d27);margin:0">Dual-Control Approval Queue</h1>
          </div>

          <div style="display:flex;align-items:center;gap:12px">
            <span style="display:inline-flex;align-items:center;gap:6px;background:var(--colors-primary-25, #edf3fd);border:1px solid var(--colors-primary-200, #99baf5);border-radius:9999px;padding:6px 14px;font-size:12px;font-weight:500;color:var(--colors-primary-700, #003289)">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg> Checker Role
            </span>
            <div id="notif-wrapper"></div>
          </div>
        </div>
      </header>

      <!-- Main Body -->
      <main style="max-width:1280px;width:100%;box-sizing:border-box;margin:0 auto;padding:28px 32px;display:flex;flex-direction:column;gap:20px">

        <!-- KPI Metrics Grid -->
        <div style="display:grid;grid-template-columns:repeat(4, 1fr);gap:14px">
          ${[
            ["Pending Checker Approval", pendingList.length, formatCurrency(pendingTotal), "var(--colors-warnings-700, #a15c07)", "var(--colors-warnings-50, #fefbe8)", "var(--colors-warnings-200, #feee95)"],
            ["Auto-Matched", approvedList.length, formatCurrency(approvedTotal), "var(--colors-primary-700, #003289)", "var(--colors-primary-25, #edf3fd)", "var(--colors-primary-200, #99baf5)"],
            ["Approved Today", approvedList.length, "No action required", "var(--colors-success-700, #067647)", "var(--colors-success-50, #ecfdf3)", "var(--colors-success-200, #abefc6)"],
            ["Sent to Exception", exceptionList.length, "Requires tax review", "var(--colors-error-700, #b42318)", "var(--colors-error-50, #fef3f2)", "var(--colors-error-200, #fecdca)"],
          ].map(([title, val, sub, color, bg, border]) => `
            <div style="background:var(--card, #fff);border:1px solid var(--colors-grays-200, #e9eaeb);border-radius:12px;padding:18px 20px">
              <span style="font-size:12px;color:var(--colors-grays-500, #717680);font-weight:500;display:block;margin-bottom:8px">${title}</span>
              <div style="display:flex;align-items:baseline;gap:8px">
                <span style="font-size:28px;font-weight:600;color:${color};line-height:1">${val}</span>
                <span style="font-size:11px;padding:2px 8px;border-radius:9999px;background:${bg};border:1px solid ${border};color:${color};font-weight:500">${sub}</span>
              </div>
            </div>
          `).join("")}
        </div>

        <!-- Filter tabs bar -->
        <div style="display:flex;align-items:center;gap:4px;border-bottom:1px solid var(--colors-grays-200, #e9eaeb);padding-bottom:12px">
          ${filterTabs.map((tab) => {
            const isActive = localState.filterStatus === tab;
            let count = allRecords.length;
            if (tab === "Pending Review") count = pendingList.length;
            else if (tab === "Approved") count = approvedList.length;
            else if (tab === "Exceptions") count = exceptionList.length;

            return `
            <button class="app-tab-btn" data-tab="${tab}" style="padding:6px 14px;border-radius:9999px;border:none;background:${isActive ? "var(--colors-primary-600, #0042b7)" : "transparent"};color:${isActive ? "#fff" : "var(--colors-grays-600, #535862)"};font-family:${F};font-size:12px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px">
              ${tab}
              <span style="background:${isActive ? "rgba(255,255,255,0.2)" : "var(--colors-grays-100, #f5f5f5)"};color:${isActive ? "#fff" : "var(--colors-grays-600, #535862)"};padding:1px 7px;border-radius:9999px;font-size:11px">${count}</span>
            </button>`;
          }).join("")}
        </div>

        <!-- Data table -->
        <div style="background:var(--card, #fff);border:1px solid var(--colors-grays-200, #e9eaeb);border-radius:12px;overflow:hidden">
          <table style="width:100%;border-collapse:collapse">
            <thead>
              <tr style="background:var(--colors-grays-50, #fafafa);border-bottom:1px solid var(--colors-grays-100, #f5f5f5)">
                <th style="padding:12px 18px;font-size:12px;font-weight:500;color:var(--colors-grays-500, #717680);text-align:left">Customer Name</th>
                <th style="padding:12px 18px;font-size:12px;font-weight:500;color:var(--colors-grays-500, #717680);text-align:left">TAN</th>
                <th style="padding:12px 18px;font-size:12px;font-weight:500;color:var(--colors-grays-500, #717680);text-align:left">Issue Type</th>
                <th style="padding:12px 18px;font-size:12px;font-weight:500;color:var(--colors-grays-500, #717680);text-align:right">26AS Amount</th>
                <th style="padding:12px 18px;font-size:12px;font-weight:500;color:var(--colors-grays-500, #717680);text-align:right">Book Amount</th>
                <th style="padding:12px 18px;font-size:12px;font-weight:500;color:var(--colors-grays-500, #717680);text-align:right">Difference</th>
                <th style="padding:12px 18px;font-size:12px;font-weight:500;color:var(--colors-grays-500, #717680);text-align:center">Status</th>
                <th style="padding:12px 18px;font-size:12px;font-weight:500;color:var(--colors-grays-500, #717680);text-align:right">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${filteredRecords.map((r) => `
                <tr style="border-bottom:1px solid var(--colors-grays-100, #f5f5f5)">
                  <td style="padding:12px 18px;font-size:12px;font-weight:600;color:var(--colors-grays-900, #181d27)">${escHtml(r.customerName)}</td>
                  <td style="padding:12px 18px;font-size:12px;color:var(--colors-grays-500, #717680)">${escHtml(r.tan)}</td>
                  <td style="padding:12px 18px;font-size:12px;color:var(--colors-grays-700, #414651)">${escHtml(r.issueType || "—")}</td>
                  <td style="padding:12px 18px;font-size:12px;font-weight:600;color:var(--colors-primary-700, #003289);text-align:right">${formatCurrency(r.amount26AS)}</td>
                  <td style="padding:12px 18px;font-size:12px;font-weight:600;color:var(--colors-grays-900, #181d27);text-align:right">${r.bookAmount > 0 ? formatCurrency(r.bookAmount) : "—"}</td>
                  <td style="padding:12px 18px;font-size:12px;font-weight:600;color:${r.difference !== 0 ? "var(--colors-error-600, #d92d20)" : "var(--colors-success-600, #079455)"};text-align:right">${r.difference === 0 ? "—" : formatCurrency(Math.abs(r.difference))}</td>
                  <td style="padding:12px 18px;text-align:center">
                    <span style="font-size:11px;font-weight:500;padding:2px 8px;border-radius:9999px;background:${r.checkerStatus === "Approved" ? "var(--colors-success-50, #ecfdf3)" : r.checkerStatus === "Exceptions" ? "var(--colors-error-50, #fef3f2)" : "var(--colors-warnings-50, #fefbe8)"};color:${r.checkerStatus === "Approved" ? "var(--colors-success-700, #067647)" : r.checkerStatus === "Exceptions" ? "var(--colors-error-700, #b42318)" : "var(--colors-warnings-700, #a15c07)"}">
                      ${escHtml(r.checkerStatus)}
                    </span>
                  </td>
                  <td style="padding:12px 18px;text-align:right">
                    ${r.checkerStatus === "Pending Review" ? `
                      <div style="display:flex;gap:6px;justify-content:flex-end">
                        <button class="app-action-reject" data-id="${r.id}" style="padding:4px 10px;border-radius:9999px;border:1px solid var(--colors-error-300, #fda29b);background:var(--colors-error-50, #fef3f2);font-size:11px;font-weight:600;color:var(--colors-error-700, #b42318);cursor:pointer">Reject</button>
                        <button class="app-action-approve" data-id="${r.id}" style="padding:4px 12px;border-radius:9999px;border:none;background:var(--colors-success-500, #17b26a);font-size:11px;font-weight:600;color:#fff;cursor:pointer">Approve</button>
                      </div>
                    ` : "—"}
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>

      </main>

      <!-- Approve Confirm Modal -->
      ${localState.showApproveModal ? buildApproveModalHTML(localState.showApproveModal) : ""}

      <!-- Reject Modal -->
      ${localState.showRejectModal ? buildRejectModalHTML(localState.showRejectModal) : ""}
    </div>`;
  }

  function buildApproveModalHTML(record) {
    const F = "var(--font-noto-sans, sans-serif)";
    return `
    <div id="app-approve-backdrop" style="position:fixed;inset:0;background:rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center;z-index:60;padding:16px">
      <div style="background:var(--card, #fff);border-radius:12px;width:100%;max-width:440px;box-shadow:0 20px 60px rgba(0,0,0,0.18);overflow:hidden">
        <div style="padding:20px 24px 0">
          <div style="width:44px;height:44px;border-radius:10px;background:var(--colors-success-50, #ecfdf3);border:1px solid var(--colors-success-200, #abefc6);display:flex;align-items:center;justify-content:center;margin-bottom:14px">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--colors-success-600, #079455)" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
          </div>
          <h2 style="font-family:${F};font-size:16px;font-weight:600;color:var(--colors-grays-900, #181d27);margin:0 0 6px">Confirm Approval</h2>
          <p style="font-family:${F};font-size:12px;color:var(--colors-grays-500, #717680);margin:0">
            You are about to approve the following manual match. This action cannot be undone.
          </p>
        </div>

        <div style="margin:16px 24px;padding:12px 14px;background:var(--colors-grays-50, #fafafa);border:1px solid var(--colors-grays-200, #e9eaeb);border-radius:8px;display:flex;flex-direction:column;gap:8px">
          <div style="display:flex;justify-content:space-between">
            <span style="font-family:${F};font-size:12px;color:var(--colors-grays-500, #717680)">Customer</span>
            <span style="font-family:${F};font-size:12px;font-weight:600;color:var(--colors-grays-900, #181d27)">${escHtml(record.customerName)}</span>
          </div>
          <div style="display:flex;justify-content:space-between">
            <span style="font-family:${F};font-size:12px;color:var(--colors-grays-500, #717680)">TAN</span>
            <span style="font-family:${F};font-size:12px;font-weight:500;color:var(--colors-grays-700, #414651)">${escHtml(record.tan)}</span>
          </div>
          <div style="display:flex;justify-content:space-between">
            <span style="font-family:${F};font-size:12px;color:var(--colors-grays-500, #717680)">Amount</span>
            <span style="font-family:${F};font-size:12px;font-weight:600;color:var(--colors-primary-700, #003289)">${formatCurrency(record.amount26AS)}</span>
          </div>
        </div>

        <div style="display:flex;gap:10px;justify-content:flex-end;padding:16px 24px 20px">
          <button id="app-approve-cancel" style="padding:9px 18px;border-radius:9999px;border:1px solid var(--colors-grays-300, #d5d7da);background:transparent;font-family:${F};font-size:12px;font-weight:500;color:var(--colors-grays-700, #414651);cursor:pointer">Cancel</button>
          <button id="app-approve-confirm" style="padding:9px 20px;border-radius:9999px;border:none;background:var(--colors-success-600, #079455);font-family:${F};font-size:12px;font-weight:600;color:#fff;cursor:pointer">Confirm Approval</button>
        </div>
      </div>
    </div>`;
  }

  function buildRejectModalHTML(record) {
    const F = "var(--font-noto-sans, sans-serif)";
    return `
    <div id="app-reject-backdrop" style="position:fixed;inset:0;background:rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center;z-index:60;padding:16px">
      <div style="background:var(--card, #fff);border-radius:12px;width:100%;max-width:440px;box-shadow:0 20px 60px rgba(0,0,0,0.18);overflow:hidden">
        <div style="padding:20px 24px 0">
          <div style="width:44px;height:44px;border-radius:10px;background:var(--colors-error-50, #fef3f2);border:1px solid var(--colors-error-200, #fecdca);display:flex;align-items:center;justify-content:center;margin-bottom:14px">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--colors-error-600, #d92d20)" stroke-width="2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          </div>
          <h2 style="font-family:${F};font-size:16px;font-weight:600;color:var(--colors-grays-900, #181d27);margin:0 0 6px">Reject Work Item</h2>
          <p style="font-family:${F};font-size:12px;color:var(--colors-grays-500, #717680);margin:0">
            Provide remarks for rejection for ${escHtml(record.customerName)}.
          </p>
        </div>

        <div style="padding:16px 24px 0">
          <textarea id="app-reject-remark-input" placeholder="Type remarks for rejection…" rows="3" style="width:100%;padding:10px;border:1px solid var(--colors-grays-300, #d5d7da);border-radius:8px;font-family:${F};font-size:12px;box-sizing:border-box">${escHtml(localState.rejectRemarks)}</textarea>
        </div>

        <div style="display:flex;gap:10px;justify-content:flex-end;padding:16px 24px 20px">
          <button id="app-reject-cancel" style="padding:9px 18px;border-radius:9999px;border:1px solid var(--colors-grays-300, #d5d7da);background:transparent;font-family:${F};font-size:12px;font-weight:500;color:var(--colors-grays-700, #414651);cursor:pointer">Cancel</button>
          <button id="app-reject-confirm" ${!localState.rejectRemarks.trim() ? "disabled" : ""} style="padding:9px 20px;border-radius:9999px;border:none;background:${localState.rejectRemarks.trim() ? "var(--colors-error-600, #d92d20)" : "var(--colors-grays-200, #e9eaeb)"};font-family:${F};font-size:12px;font-weight:600;color:${localState.rejectRemarks.trim() ? "#fff" : "var(--colors-grays-400, #a4a7ae)"};cursor:${localState.rejectRemarks.trim() ? "pointer" : "not-allowed"}">Reject</button>
        </div>
      </div>
    </div>`;
  }

  function bindEvents() {
    const backBtn = document.getElementById("app-back-btn");
    if (backBtn) backBtn.addEventListener("click", () => AppState.navigate("summary"));

    document.querySelectorAll(".app-tab-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        localState.filterStatus = e.currentTarget.getAttribute("data-tab");
        render();
      });
    });

    document.querySelectorAll(".app-action-approve").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const id = e.currentTarget.getAttribute("data-id");
        const rec = MOCK_DATA_ALL.find((r) => r.id === id);
        if (rec) {
          localState.showApproveModal = rec;
          render();
        }
      });
    });

    document.querySelectorAll(".app-action-reject").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const id = e.currentTarget.getAttribute("data-id");
        const rec = MOCK_DATA_ALL.find((r) => r.id === id);
        if (rec) {
          localState.showRejectModal = rec;
          localState.rejectRemarks = "";
          render();
        }
      });
    });

    // Approve confirm modal
    const approveCancel = document.getElementById("app-approve-cancel");
    if (approveCancel) approveCancel.addEventListener("click", () => { localState.showApproveModal = null; render(); });

    const approveConfirm = document.getElementById("app-approve-confirm");
    if (approveConfirm) {
      approveConfirm.addEventListener("click", () => {
        if (!localState.showApproveModal) return;
        const id = localState.showApproveModal.id;
        AppState.set("approvedIds", new Set([...AppState.get("approvedIds"), id]));
        AppState.set("rejectedIds", new Set([...AppState.get("rejectedIds")].filter((recId) => recId !== id)));
        localState.showApproveModal = null;
        render();
      });
    }

    // Reject confirm modal
    const rejectCancel = document.getElementById("app-reject-cancel");
    if (rejectCancel) rejectCancel.addEventListener("click", () => { localState.showRejectModal = null; render(); });

    const rejectRemarkInp = document.getElementById("app-reject-remark-input");
    if (rejectRemarkInp) {
      rejectRemarkInp.addEventListener("input", (e) => {
        localState.rejectRemarks = e.target.value;
        const confirmBtn = document.getElementById("app-reject-confirm");
        if (confirmBtn) {
          const hasVal = localState.rejectRemarks.trim().length > 0;
          confirmBtn.style.background = hasVal ? "var(--colors-error-600, #d92d20)" : "var(--colors-grays-200, #e9eaeb)";
          confirmBtn.style.color = hasVal ? "#fff" : "var(--colors-grays-400, #a4a7ae)";
          confirmBtn.style.cursor = hasVal ? "pointer" : "not-allowed";
        }
      });
    }

    const rejectConfirm = document.getElementById("app-reject-confirm");
    if (rejectConfirm) {
      rejectConfirm.addEventListener("click", () => {
        if (!localState.showRejectModal || !localState.rejectRemarks.trim()) return;
        const id = localState.showRejectModal.id;
        AppState.set("rejectedIds", new Set([...AppState.get("rejectedIds"), id]));
        AppState.set("approvedIds", new Set([...AppState.get("approvedIds")].filter((recId) => recId !== id)));
        localState.showRejectModal = null;
        localState.rejectRemarks = "";
        render();
      });
    }
  }

  return { render };
})();
