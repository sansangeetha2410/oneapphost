/**
 * match-summary.js — Match Summary / Post-Approval View Screen
 * 1:1 Port of MatchSummaryScreen.tsx
 */

const MatchSummaryPage = (() => {
  function get26ASData(r) {
    return {
      tan: r.tan,
      amount: r.amount26AS,
      deductionDate: "15 Jul 2024",
      section: "Section 194J",
      challanNumber: "ITNS 281-00156",
      tdsCertificate: "FY 2024-25 Q2",
    };
  }

  function getBookBifurcation(r) {
    const total = r.bookAmount;
    if (total === 0) return [];
    const seed = parseInt(r.id, 10) || 1;
    const a = Math.round(total * (0.5 + ((seed * 7) % 11) / 100));
    const b = Math.round(total * (0.3 - ((seed * 3) % 7) / 100));
    const c = total - a - b;
    return [
      { subsystem: "Lending", reference: "LN-2024-00567", glAccount: "2100-5678", postingDate: "12 Jul 2024", amount: a },
      { subsystem: "Leasing", reference: "LS-77821", glAccount: "4400-1230", postingDate: "13 Jul 2024", amount: b },
      { subsystem: "Treasury", reference: "TR-9912", glAccount: "5200-9001", postingDate: "14 Jul 2024", amount: c },
    ].filter((e) => e.amount > 0);
  }

  function getApprovalDate(r) {
    const seed = parseInt(r.id, 10) || 1;
    const day = ((seed * 3) % 28) + 1;
    return `${String(day).padStart(2, "0")} July 2026`;
  }

  function SubsystemTag(name) {
    const tagStyles = {
      Lending: { bg: "var(--colors-primary-50, #d1e0fa)", border: "var(--colors-primary-200, #99baf5)", color: "var(--colors-primary-700, #003289)" },
      Leasing: { bg: "var(--colors-warnings-50, #fefbe8)", border: "var(--colors-warnings-200, #feee95)", color: "var(--colors-warnings-700, #a15c07)" },
      Treasury: { bg: "var(--colors-success-50, #ecfdf3)", border: "var(--colors-success-200, #abefc6)", color: "var(--colors-success-700, #067647)" },
    };
    const s = tagStyles[name] || { bg: "var(--colors-grays-100, #f5f5f5)", border: "var(--colors-grays-200, #e9eaeb)", color: "var(--colors-grays-700, #414651)" };

    return `
      <span style="display:inline-flex;align-items:center;gap:5px;background:${s.bg};border:1px solid ${s.border};color:${s.color};border-radius:9999px;padding:3px 10px;font-family:var(--font-noto-sans);font-size:12px;font-weight:500;white-space:nowrap">
        <span style="width:5px;height:5px;border-radius:50%;background:${s.color};flex-shrink:0"></span>
        ${escHtml(name)}
      </span>`;
  }

  function render() {
    const root = document.getElementById("screen-root");
    if (!root) return;
    const record = AppState.get("viewingMatchRecord");
    if (!record) {
      AppState.navigate("summary");
      return;
    }
    root.innerHTML = buildHTML(record);
    bindEvents(record);
  }

  function buildHTML(r) {
    const F = "var(--font-noto-sans, sans-serif)";
    const data26AS = get26ASData(r);
    const bookEntries = getBookBifurcation(r);
    const bookTotal = bookEntries.reduce((sum, e) => sum + e.amount, 0);
    const diff = data26AS.amount - bookTotal;
    const isFullMatch = Math.abs(diff) < 1;
    const approvalDate = getApprovalDate(r);
    const headerTitle = AppState.get("matchSummaryHeaderTitle") || "Exception";

    return `
    <div style="min-height:100vh;background:var(--colors-grays-50, #fafafa);font-family:${F};max-width:100%;overflow-x:hidden">

      <!-- Header -->
      <header style="background:var(--card, #fff);border-bottom:1px solid var(--colors-grays-200, #e9eaeb);padding:0 32px;position:sticky;top:0;z-index:20">
        <div style="max-width:1280px;margin:0 auto;padding:14px 0;display:flex;align-items:center;justify-content:space-between;gap:16px">
          <div>
            <button id="ms-back-btn" style="display:inline-flex;align-items:center;gap:6px;background:transparent;color:var(--colors-grays-600, #535862);border:none;padding:0 0 10px;font-family:${F};font-size:12px;font-weight:500;cursor:pointer">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
              Back to list
            </button>

            <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px">
              <span style="font-size:12px;color:var(--colors-grays-400, #a4a7ae)">Exception Management</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--colors-grays-300, #d5d7da)" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
              <span style="font-size:12px;color:var(--colors-grays-400, #a4a7ae)">${escHtml(r.customerName)}</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--colors-grays-300, #d5d7da)" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
              <span style="font-size:12px;font-weight:500;color:var(--colors-grays-700, #414651)">View</span>
            </div>

            <div style="display:flex;align-items:center;gap:12px">
              <h1 style="font-size:24px;font-weight:600;color:var(--colors-grays-900, #181d27);margin:0">
                ${escHtml(headerTitle)}
              </h1>
              <button id="ms-download-excel" style="display:inline-flex;align-items:center;gap:6px;background:var(--colors-success-50, #ecfdf3);color:var(--colors-success-700, #067647);border:1px solid var(--colors-success-200, #abefc6);border-radius:9999px;padding:6px 14px;font-size:12px;font-weight:500;cursor:pointer">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                Excel
              </button>
              <span style="font-size:12px;color:var(--colors-grays-500, #717680)">
                ${escHtml(r.customerName)} · TAN ${escHtml(r.tan)}
              </span>
            </div>
          </div>
          <div id="notif-wrapper"></div>
        </div>
      </header>

      <!-- Main Body -->
      <main style="max-width:1280px;margin:0 auto;padding:28px 32px;display:flex;flex-direction:column;gap:20px">

        <!-- Approved banner -->
        <div style="display:flex;align-items:center;gap:10px;padding:12px 16px;background:var(--colors-success-50, #ecfdf3);border:1px solid var(--colors-success-200, #abefc6);border-radius:12px;color:var(--colors-success-700, #067647);font-size:12px">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--colors-success-600, #079455)" stroke-width="2" style="flex-shrink:0"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          Approved on ${approvalDate} by Taxation Team · ${isFullMatch ? "Full Match" : "Manual Match Accepted"}
        </div>

        <!-- 30 / 70 layout -->
        <div style="display:flex;gap:20px;align-items:flex-start">

          <!-- Form 26AS panel (30%) -->
          <div style="flex:0 0 30%;width:30%;min-width:0">
            <section style="background:var(--card, #fff);border:1px solid var(--colors-grays-200, #e9eaeb);border-radius:12px;overflow:hidden">
              <div style="display:flex;align-items:center;gap:10px;padding:14px 18px;border-bottom:1px solid var(--colors-grays-100, #f5f5f5);background:var(--colors-grays-50, #fafafa)">
                <div style="width:28px;height:28px;border-radius:6px;background:var(--colors-primary-500, #0053e5);display:flex;align-items:center;justify-content:center">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                </div>
                <div>
                  <p style="font-size:12px;font-weight:600;color:var(--colors-grays-900, #181d27);margin:0">Form 26AS</p>
                  <p style="font-size:12px;color:var(--colors-grays-500, #717680);margin:0">Income Tax Department data</p>
                </div>
              </div>

              <div style="padding:16px 18px;border-bottom:1px solid var(--colors-grays-100, #f5f5f5);background:var(--colors-primary-25, #edf3fd)">
                <p style="font-size:12px;font-weight:500;color:var(--colors-grays-500, #717680);margin:0 0 4px">TDS Amount as per 26AS</p>
                <p style="font-size:28px;font-weight:600;color:var(--colors-primary-700, #003289);margin:0;line-height:1.2">
                  ${formatCurrency(data26AS.amount)}
                </p>
              </div>

              <div style="padding:8px 6px">
                ${[
                  ["TAN", data26AS.tan],
                  ["Deduction Date", data26AS.deductionDate],
                  ["Section", data26AS.section],
                  ["Challan Number", data26AS.challanNumber],
                  ["TDS Certificate", data26AS.tdsCertificate],
                ].map(([lbl, val]) => `
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 14px">
                    <span style="font-size:12px;font-weight:500;color:var(--colors-grays-500, #717680)">${lbl}</span>
                    <span style="font-size:12px;font-weight:500;color:var(--colors-grays-900, #181d27);text-align:right">${escHtml(val)}</span>
                  </div>
                  <div style="height:1px;background:var(--colors-grays-100, #f5f5f5);margin:4px 0"></div>
                `).join("")}
              </div>
            </section>
          </div>

          <!-- Books bifurcation panel (70%) -->
          <div style="flex:1;min-width:0">
            <section style="background:var(--card, #fff);border:1px solid var(--colors-grays-200, #e9eaeb);border-radius:12px;overflow:hidden">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 18px;border-bottom:1px solid var(--colors-grays-100, #f5f5f5);background:var(--colors-grays-50, #fafafa)">
                <div>
                  <p style="font-size:12px;font-weight:600;color:var(--colors-grays-900, #181d27);margin:0">Books Bifurcation</p>
                  <p style="font-size:12px;color:var(--colors-grays-500, #717680);margin:0">Matched book entries</p>
                </div>
                <div style="text-align:right">
                  <p style="font-size:12px;color:var(--colors-grays-500, #717680);margin:0">Book Total</p>
                  <p style="font-size:16px;font-weight:600;color:var(--colors-grays-900, #181d27);margin:0">
                    ${formatCurrency(bookTotal)}
                  </p>
                </div>
              </div>

              <table style="width:100%;border-collapse:collapse">
                <thead>
                  <tr style="background:var(--colors-grays-50, #fafafa)">
                    <th style="padding:10px 18px;font-size:12px;font-weight:500;color:var(--colors-grays-500, #717680);text-align:left;border-bottom:1px solid var(--colors-grays-100, #f5f5f5)">Subsystem</th>
                    <th style="padding:10px 18px;font-size:12px;font-weight:500;color:var(--colors-grays-500, #717680);text-align:left;border-bottom:1px solid var(--colors-grays-100, #f5f5f5)">Reference</th>
                    <th style="padding:10px 18px;font-size:12px;font-weight:500;color:var(--colors-grays-500, #717680);text-align:left;border-bottom:1px solid var(--colors-grays-100, #f5f5f5)">GL Account</th>
                    <th style="padding:10px 18px;font-size:12px;font-weight:500;color:var(--colors-grays-500, #717680);text-align:left;border-bottom:1px solid var(--colors-grays-100, #f5f5f5)">Posting Date</th>
                    <th style="padding:10px 18px;font-size:12px;font-weight:500;color:var(--colors-grays-500, #717680);text-align:right;border-bottom:1px solid var(--colors-grays-100, #f5f5f5)">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  ${bookEntries.map((e) => `
                    <tr style="border-bottom:1px solid var(--colors-grays-100, #f5f5f5)">
                      <td style="padding:12px 18px">${SubsystemTag(e.subsystem)}</td>
                      <td style="padding:12px 18px;font-size:12px;color:var(--colors-grays-900, #181d27)">${escHtml(e.reference)}</td>
                      <td style="padding:12px 18px;font-size:12px;color:var(--colors-grays-700, #414651)">${escHtml(e.glAccount)}</td>
                      <td style="padding:12px 18px;font-size:12px;color:var(--colors-grays-700, #414651)">${escHtml(e.postingDate)}</td>
                      <td style="padding:12px 18px;text-align:right;font-size:12px;font-weight:600;color:var(--colors-grays-900, #181d27)">${formatCurrency(e.amount)}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </section>
          </div>
        </div>

        <!-- Difference summary bar -->
        <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 20px;background:var(--card, #fff);border:1px solid var(--colors-success-200, #abefc6);border-radius:12px">
          <div style="display:flex;align-items:center;gap:10px">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--colors-success-600, #079455)" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            <span style="font-size:12px;font-weight:500;color:var(--colors-grays-600, #535862)">Matched & Reconciled</span>
          </div>
          <span style="font-size:16px;font-weight:600;color:var(--colors-success-700, #067647)">
            ${diff === 0 ? "₹0 — Balanced" : formatCurrency(Math.abs(diff))}
          </span>
        </div>

      </main>
    </div>`;
  }

  function bindEvents(r) {
    const backBtn = document.getElementById("ms-back-btn");
    if (backBtn) {
      backBtn.addEventListener("click", () => AppState.navigate("summary"));
    }

    const downloadBtn = document.getElementById("ms-download-excel");
    if (downloadBtn) {
      downloadBtn.addEventListener("click", () => {
        const bookEntries = getBookBifurcation(r);
        const headers = ["Subsystem", "Reference", "GL Account", "Posting Date", "Amount (INR)"];
        const rows = bookEntries.map((e) => [e.subsystem, e.reference, e.glAccount, e.postingDate, e.amount.toString()]);
        const meta = [
          ["Customer", r.customerName],
          ["TAN", r.tan],
          ["26AS Amount", r.amount26AS.toString()],
          ["Book Total", r.bookAmount.toString()],
          ["Approval Status", "Approved"],
          ["Approved On", getApprovalDate(r)],
          [],
        ];
        const escape = (v) => `"${String(v).replace(/"/g, '""')}"`;
        const csv = [...meta, headers, ...rows].map((row) => row.map(escape).join(",")).join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `approved_${r.tan}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      });
    }
  }

  return { render };
})();
