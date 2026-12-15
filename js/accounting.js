/**
 * accounting.js — Accounting Preview / GL Journal Entries Screen
 * 1:1 Port of AccountingPreviewScreen.tsx
 */

const AccountingPage = (() => {
  let localState = {
    postingStatus: "pending", // pending | posting | posted
  };

  function buildJournalEntries(record) {
    const amt = record.amount26AS;
    const diff = record.difference;
    const absDiff = Math.abs(diff);
    const postDate = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

    const base = [
      { id: "1", tan: record.tan, customerName: record.customerName, subsystem: "GL", glCode: "1310-TDS-REC", glDescription: "TDS Receivable — Form 26AS", debit: amt, credit: 0, postingDate: postDate, status: "Ready" },
      { id: "2", tan: record.tan, customerName: record.customerName, subsystem: "Treasury", glCode: "2130-TDS-CLR", glDescription: "TDS Payable Clearing Account", debit: 0, credit: amt, postingDate: postDate, status: "Ready" },
    ];

    if (absDiff > 0) {
      base.push(
        { id: "3", tan: record.tan, customerName: record.customerName, subsystem: "Lending", glCode: "5900-TDS-VAR", glDescription: "TDS Variance Account (Unreconciled)", debit: diff > 0 ? absDiff : 0, credit: diff < 0 ? absDiff : 0, postingDate: postDate, status: absDiff > 5000 ? "Warning" : "Ready" },
        { id: "4", tan: record.tan, customerName: record.customerName, subsystem: "Leasing", glCode: "2130-TDS-CLR", glDescription: "TDS Clearing Adjustment", debit: diff < 0 ? absDiff : 0, credit: diff > 0 ? absDiff : 0, postingDate: postDate, status: "Ready" }
      );
    }

    return base;
  }

  function render() {
    const root = document.getElementById("screen-root");
    if (!root) return;
    const record = AppState.get("accountingRecord");
    if (!record) {
      AppState.navigate("summary");
      return;
    }
    localState.postingStatus = "pending";
    root.innerHTML = buildHTML(record);
    bindEvents(record);
  }

  function buildHTML(r) {
    const F = "var(--font-noto-sans, sans-serif)";
    const entries = buildJournalEntries(r);
    const totalDebit = entries.reduce((s, e) => s + e.debit, 0);
    const totalCredit = entries.reduce((s, e) => s + e.credit, 0);
    const isBalanced = Math.abs(totalDebit - totalCredit) < 1;
    const postingStatus = localState.postingStatus;

    return `
    <div style="min-height:100vh;background:var(--colors-grays-50, #fafafa);font-family:${F};max-width:100%;overflow-x:hidden">

      <!-- Header -->
      <header style="background:var(--card, #fff);border-bottom:1px solid var(--colors-grays-200, #e9eaeb);padding:0 32px;position:sticky;top:0;z-index:20">
        <div style="max-width:1280px;width:100%;box-sizing:border-box;margin:0 auto;padding:14px 0;display:flex;align-items:center;justify-content:space-between;gap:16px">
          <div>
            <button id="acc-back-btn" style="display:inline-flex;align-items:center;gap:6px;background:transparent;color:var(--colors-grays-600, #535862);border:none;padding:0 0 10px;font-family:${F};font-size:12px;font-weight:500;cursor:pointer">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
              Back to Dashboard
            </button>
            <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px">
              <span style="font-size:12px;color:var(--colors-grays-400, #a4a7ae)">Reconciliation Automation Engine</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--colors-grays-300, #d5d7da)" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
              <span style="font-size:12px;font-weight:500;color:var(--colors-grays-700, #414651)">Accounting Preview</span>
            </div>
            <div style="display:flex;align-items:center;gap:12px">
              <h1 style="font-size:24px;font-weight:600;color:var(--colors-grays-900, #181d27);margin:0">Accounting Preview</h1>
              <span style="font-size:12px;color:var(--colors-grays-500, #717680)">
                ${escHtml(r.customerName)} · TAN ${escHtml(r.tan)}
              </span>
            </div>
          </div>

          <div style="display:flex;align-items:center;gap:12px">
            <button id="acc-download-btn" style="display:inline-flex;align-items:center;gap:6px;background:var(--card, #fff);border:1px solid var(--colors-grays-300, #d5d7da);border-radius:9999px;padding:8px 16px;font-size:12px;font-weight:500;color:var(--colors-grays-700, #414651);cursor:pointer">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg> Export CSV
            </button>
            <div id="notif-wrapper"></div>
            ${postingStatus === "pending" ? `
              <button id="acc-post-btn" style="display:inline-flex;align-items:center;gap:6px;background:var(--colors-primary-600, #0042b7);border:none;border-radius:9999px;padding:8px 20px;font-size:12px;font-weight:600;color:#fff;cursor:pointer">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg> Post to GL
              </button>
            ` : postingStatus === "posting" ? `
              <button disabled style="display:inline-flex;align-items:center;gap:6px;background:var(--colors-primary-600, #0042b7);border:none;border-radius:9999px;padding:8px 20px;font-size:12px;font-weight:600;color:#fff;opacity:0.75">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="anim-spin"><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/></svg> Posting…
              </button>
            ` : `
              <span style="display:inline-flex;align-items:center;gap:6px;background:var(--colors-success-50, #ecfdf3);border:1px solid var(--colors-success-200, #abefc6);border-radius:9999px;padding:6px 16px;font-size:12px;font-weight:600;color:var(--colors-success-700, #067647)">
                <span style="width:6px;height:6px;border-radius:50%;background:var(--colors-success-500, #17b26a)"></span> Posted to GL
              </span>
            `}
          </div>
        </div>
      </header>

      <!-- Main Body -->
      <main style="max-width:1280px;margin:0 auto;padding:28px 32px;display:flex;flex-direction:column;gap:20px">

        <!-- Balance Status Check Banner -->
        <div style="padding:12px 16px;border-radius:12px;display:flex;align-items:center;gap:10px;background:${isBalanced ? "var(--colors-success-50, #ecfdf3)" : "var(--colors-error-50, #fef3f2)"};border:1px solid ${isBalanced ? "var(--colors-success-200, #abefc6)" : "var(--colors-error-200, #fecdca)"}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${isBalanced ? "var(--colors-success-600, #079455)" : "var(--colors-error-600, #d92d20)"}" stroke-width="2">
            ${isBalanced ? `<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>` : `<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>`}
          </svg>
          <span style="font-size:12px;font-weight:600;color:${isBalanced ? "var(--colors-success-700, #067647)" : "var(--colors-error-700, #b42318)"}">
            ${isBalanced ? `Entries balanced — Total Debit ${formatCurrency(totalDebit)} = Total Credit ${formatCurrency(totalCredit)}` : `Entries not balanced — Debit ${formatCurrency(totalDebit)} ≠ Credit ${formatCurrency(totalCredit)}`}
          </span>
        </div>

        <!-- Summary KPI stat cards -->
        <div style="display:grid;grid-template-columns:repeat(5, 1fr);gap:14px">
          ${[
            ["Total Lines", entries.length, "var(--colors-grays-900, #181d27)"],
            ["Total Debit", formatCurrency(totalDebit), "var(--colors-primary-700, #003289)"],
            ["Total Credit", formatCurrency(totalCredit), "var(--colors-grays-900, #181d27)"],
            ["Net Balance", formatCurrency(totalDebit - totalCredit), isBalanced ? "var(--colors-success-700, #067647)" : "var(--colors-error-700, #b42318)"],
            ["Status", isBalanced ? "Balanced ✓" : "Unbalanced ✗", isBalanced ? "var(--colors-success-700, #067647)" : "var(--colors-error-700, #b42318)"],
          ].map(([label, val, col]) => `
            <div style="background:var(--card, #fff);border:1px solid var(--colors-grays-200, #e9eaeb);border-radius:12px;padding:16px 18px">
              <p style="font-size:12px;color:var(--colors-grays-500, #717680);margin:0 0 4px;font-weight:500">${label}</p>
              <p style="font-size:18px;font-weight:600;color:${col};margin:0">${val}</p>
            </div>
          `).join("")}
        </div>

        <!-- Journal Entries Table -->
        <div style="background:var(--card, #fff);border:1px solid var(--colors-grays-200, #e9eaeb);border-radius:12px;overflow:hidden">
          <div style="padding:14px 18px;border-bottom:1px solid var(--colors-grays-100, #f5f5f5);background:var(--colors-grays-50, #fafafa);display:flex;align-items:center;justify-content:space-between">
            <span style="font-size:14px;font-weight:600;color:var(--colors-grays-900, #181d27)">Journal Entries (${entries.length} lines)</span>
            <span style="font-size:12px;color:var(--colors-grays-500, #717680)">Posting Date: ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</span>
          </div>

          <table style="width:100%;border-collapse:collapse">
            <thead>
              <tr style="background:var(--colors-grays-50, #fafafa);border-bottom:1px solid var(--colors-grays-100, #f5f5f5)">
                <th style="padding:10px 16px;font-size:12px;font-weight:500;color:var(--colors-grays-500, #717680);text-align:left">#</th>
                <th style="padding:10px 16px;font-size:12px;font-weight:500;color:var(--colors-grays-500, #717680);text-align:left">Subsystem</th>
                <th style="padding:10px 16px;font-size:12px;font-weight:500;color:var(--colors-grays-500, #717680);text-align:left">GL Code</th>
                <th style="padding:10px 16px;font-size:12px;font-weight:500;color:var(--colors-grays-500, #717680);text-align:left">Description</th>
                <th style="padding:10px 16px;font-size:12px;font-weight:500;color:var(--colors-grays-500, #717680);text-align:right">Debit (₹)</th>
                <th style="padding:10px 16px;font-size:12px;font-weight:500;color:var(--colors-grays-500, #717680);text-align:right">Credit (₹)</th>
                <th style="padding:10px 16px;font-size:12px;font-weight:500;color:var(--colors-grays-500, #717680);text-align:center">Status</th>
              </tr>
            </thead>
            <tbody>
              ${entries.map((e, idx) => `
                <tr style="border-bottom:1px solid var(--colors-grays-100, #f5f5f5)">
                  <td style="padding:12px 16px;font-size:12px;color:var(--colors-grays-400, #a4a7ae)">${idx + 1}</td>
                  <td style="padding:12px 16px;font-size:12px;font-weight:500;color:var(--colors-grays-900, #181d27)">${escHtml(e.subsystem)}</td>
                  <td style="padding:12px 16px;font-size:12px;font-weight:600;color:var(--colors-primary-700, #003289)">${escHtml(e.glCode)}</td>
                  <td style="padding:12px 16px;font-size:12px;color:var(--colors-grays-700, #414651)">${escHtml(e.glDescription)}</td>
                  <td style="padding:12px 16px;font-size:12px;font-weight:600;color:${e.debit > 0 ? "var(--colors-grays-900, #181d27)" : "var(--colors-grays-400, #a4a7ae)"};text-align:right">${e.debit > 0 ? formatCurrency(e.debit) : "—"}</td>
                  <td style="padding:12px 16px;font-size:12px;font-weight:600;color:${e.credit > 0 ? "var(--colors-grays-900, #181d27)" : "var(--colors-grays-400, #a4a7ae)"};text-align:right">${e.credit > 0 ? formatCurrency(e.credit) : "—"}</td>
                  <td style="padding:12px 16px;text-align:center">
                    <span style="font-size:11px;font-weight:500;padding:2px 8px;border-radius:9999px;background:${e.status === "Ready" ? "var(--colors-success-50, #ecfdf3)" : "var(--colors-warnings-50, #fefbe8)"};color:${e.status === "Ready" ? "var(--colors-success-700, #067647)" : "var(--colors-warnings-700, #a15c07)"}">
                      ${escHtml(e.status)}
                    </span>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>

      </main>
    </div>`;
  }

  function bindEvents(r) {
    const backBtn = document.getElementById("acc-back-btn");
    if (backBtn) backBtn.addEventListener("click", () => AppState.navigate("summary"));

    const postBtn = document.getElementById("acc-post-btn");
    if (postBtn) {
      postBtn.addEventListener("click", () => {
        localState.postingStatus = "posting";
        render();
        setTimeout(() => {
          localState.postingStatus = "posted";
          render();
        }, 1200);
      });
    }

    const downloadBtn = document.getElementById("acc-download-btn");
    if (downloadBtn) {
      downloadBtn.addEventListener("click", () => {
        const entries = buildJournalEntries(r);
        const headers = ["ID", "Subsystem", "GL Code", "GL Description", "Debit (INR)", "Credit (INR)", "Posting Date", "Status"];
        const rows = entries.map((e) => [e.id, e.subsystem, e.glCode, e.glDescription, e.debit.toString(), e.credit.toString(), e.postingDate, e.status]);
        const csv = [headers, ...rows].map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `journal_entries_${r.tan}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      });
    }
  }

  return { render };
})();
