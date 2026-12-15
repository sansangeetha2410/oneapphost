/**
 * comparison.js — Exception / Side-by-Side Review Screen
 * 1:1 Port of ComparisonScreen.tsx
 */

const ComparisonPage = (() => {
  let localState = {
    currentTransactionId: null,
    exceptionSent: false,
    showExceptionModal: false,
    exceptionRemark: "",
    showManualMatch: false,
    matchedEntries: new Set(),
    manualAmounts: {},
  };

  function get26ASData(t) {
    return {
      tan: t.tan,
      amount: t.amount26AS,
      deductionDate: "15 Jul 2024",
      section: "Section 194J",
      challanNumber: "ITNS 281-00156",
      tdsCertificate: "FY 2024-25 Q2",
    };
  }

  function getBookBifurcation(t) {
    const total = t.bookAmount;
    if (total === 0) return [];
    const seed = parseInt(t.id, 10) || 1;
    const a = Math.round(total * (0.5 + ((seed * 7) % 11) / 100));
    const b = Math.round(total * (0.3 - ((seed * 3) % 7) / 100));
    const c = total - a - b;
    return [
      { subsystem: "Lending", reference: "LN-2024-00567", glAccount: "2100-5678", postingDate: "12 Jul 2024", amount: a },
      { subsystem: "Leasing", reference: "LS-77821", glAccount: "4400-1230", postingDate: "13 Jul 2024", amount: b },
      { subsystem: "Treasury", reference: "TR-9912", glAccount: "5200-9001", postingDate: "14 Jul 2024", amount: c },
    ].filter((e) => e.amount > 0);
  }

  function SubsystemTag(name) {
    return `
      <span style="display:inline-flex;align-items:center;gap:5px;background:var(--card, #ffffff);border:1px solid var(--colors-grays-300, #d5d7da);color:var(--colors-grays-700, #414651);border-radius:9999px;padding:3px 10px;font-family:var(--font-noto-sans);font-size:12px;font-weight:500;white-space:nowrap">
        <span style="width:5px;height:5px;border-radius:50%;background:var(--colors-grays-900, #181d27);flex-shrink:0"></span>
        ${escHtml(name)}
      </span>`;
  }

  function render() {
    const root = document.getElementById("screen-root");
    if (!root) return;
    const transaction = AppState.get("selectedTransaction");
    if (!transaction) {
      AppState.navigate("summary");
      return;
    }
    if (localState.currentTransactionId !== transaction.id) {
      localState.currentTransactionId = transaction.id;
      localState.exceptionSent = false;
      localState.exceptionRemark = "";
      localState.showManualMatch = false;
      localState.matchedEntries = new Set();
      localState.manualAmounts = {};
    }
    root.innerHTML = buildHTML(transaction);
    bindEvents(transaction);
  }

  function buildHTML(t) {
    const F = "var(--font-noto-sans, sans-serif)";
    const data26AS = get26ASData(t);
    const bookEntries = getBookBifurcation(t);
    const bookTotal = bookEntries.reduce((sum, e) => sum + e.amount, 0);
    const diff = data26AS.amount - bookTotal;
    const hasMismatch = diff !== 0;
    const isLargeMismatch = Math.abs(diff) > 10000;
    const exceptionSent = localState.exceptionSent;
    const isPartialMatch = t.status === "Partial Match";
    const isUnmatched = t.status === "Unmatched";

    return `
    <div style="min-height:100vh;background:var(--colors-grays-50, #fafafa);font-family:${F};max-width:100%;overflow-x:hidden">

      <!-- Header -->
      <header style="background:var(--card, #fff);border-bottom:1px solid var(--colors-grays-200, #e9eaeb);padding:0 32px;position:sticky;top:0;z-index:20">
        <div style="max-width:1280px;width:100%;box-sizing:border-box;margin:0 auto;padding:14px 0;display:flex;align-items:center;justify-content:space-between;gap:16px">
          <div>
            <button id="comp-back-btn" style="display:inline-flex;align-items:center;gap:6px;background:transparent;color:var(--colors-grays-600, #535862);border:none;padding:0 0 10px;font-family:${F};font-size:12px;font-weight:500;cursor:pointer">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
              Back to list
            </button>
            <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px">
              <span style="font-size:12px;color:var(--colors-grays-400, #a4a7ae)">Exception Management</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--colors-grays-300, #d5d7da)" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
              <span style="font-size:12px;color:var(--colors-grays-400, #a4a7ae)">${escHtml(t.customerName)}</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--colors-grays-300, #d5d7da)" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
              <span style="font-size:12px;font-weight:500;color:${exceptionSent ? "var(--colors-error-600, #d92d20)" : "var(--colors-grays-700, #414651)"}">
                ${exceptionSent ? "Exception Filed" : "Review"}
              </span>
            </div>
            <div style="display:flex;align-items:center;gap:12px">
              <h1 style="font-size:24px;font-weight:600;color:${exceptionSent ? "var(--colors-error-700, #b42318)" : "var(--colors-grays-900, #181d27)"};margin:0">
                ${exceptionSent ? "Exception Filed" : "Review"}
              </h1>
              <span style="font-size:12px;color:var(--colors-grays-500, #717680)">
                ${escHtml(t.customerName)} · TAN ${escHtml(t.tan)}
              </span>
            </div>
          </div>

          <div style="display:flex;align-items:center;gap:12px">
            ${t.issueType ? `
              <span style="display:inline-flex;align-items:center;gap:6px;background:${isLargeMismatch ? "var(--colors-error-50, #fef3f2)" : "var(--colors-warnings-50, #fefbe8)"};color:${isLargeMismatch ? "var(--colors-error-700, #b42318)" : "var(--colors-warnings-700, #a15c07)"};border:1px solid ${isLargeMismatch ? "var(--colors-error-200, #fecdca)" : "var(--colors-warnings-200, #feee95)"};border-radius:9999px;padding:4px 12px;font-size:12px;font-weight:500;flex-shrink:0">
                <span style="width:6px;height:6px;border-radius:50%;background:${isLargeMismatch ? "var(--colors-error-500, #f04438)" : "var(--colors-warnings-500, #eaaa08)"}"></span>
                ${escHtml(t.issueType)}
              </span>
            ` : ""}
            <div id="notif-wrapper"></div>
          </div>
        </div>
      </header>

      <!-- Main Body -->
      <main style="max-width:1280px;margin:0 auto;padding:28px 32px;display:flex;flex-direction:column;gap:20px">

        <!-- Banner -->
        <div style="display:flex;align-items:center;gap:10px;padding:10px 16px;background:${exceptionSent ? "var(--colors-error-50, #fef3f2)" : "var(--colors-grays-50, #fafafa)"};border:1px solid ${exceptionSent ? "var(--colors-error-200, #fecdca)" : "var(--colors-grays-200, #e9eaeb)"};border-radius:12px;color:${exceptionSent ? "var(--colors-error-700, #b42318)" : "var(--colors-grays-600, #535862)"};font-size:12px">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="flex-shrink:0"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          ${exceptionSent ? "This record has been sent for exception. Returning to dashboard…" : isUnmatched ? "Read-only review of unmatched record against 26AS." : isPartialMatch ? "Review the bifurcation against 26AS. Click Submit to finalise." : "Read-only review for the Taxation team. Review the bifurcation against 26AS."}
        </div>

        <!-- 30 / 70 Flex layout -->
        <div style="display:flex;gap:20px;align-items:flex-start">

          <!-- 26AS Panel (30%) -->
          <div style="flex:0 0 30%;width:30%;min-width:0">
            <section style="background:var(--card, #fff);border:1px solid ${exceptionSent ? "var(--colors-error-200, #fecdca)" : "var(--colors-grays-200, #e9eaeb)"};border-radius:12px;overflow:hidden">
              <div style="display:flex;align-items:center;gap:10px;padding:14px 18px;border-bottom:1px solid var(--colors-grays-100, #f5f5f5);background:var(--colors-grays-50, #fafafa)">
                <div style="width:28px;height:28px;border-radius:6px;background:${exceptionSent ? "var(--colors-error-600, #d92d20)" : "var(--colors-primary-500, #0053e5)"};display:flex;align-items:center;justify-content:center">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                </div>
                <div>
                  <p style="font-size:12px;font-weight:600;color:var(--colors-grays-900, #181d27);margin:0">
                    ${exceptionSent ? "Form 26AS — Exception Flagged" : "Form 26AS"}
                  </p>
                  <p style="font-size:12px;color:var(--colors-grays-500, #717680);margin:0">
                    ${exceptionSent ? "Record sent for exception review" : "Income Tax Department data"}
                  </p>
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

          <!-- Books Panel (70%) -->
          <div style="flex:1;min-width:0">
            <section style="background:var(--card, #fff);border:1px solid var(--colors-grays-200, #e9eaeb);border-radius:12px;overflow:hidden">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 18px;border-bottom:1px solid var(--colors-grays-100, #f5f5f5);background:var(--colors-grays-50, #fafafa)">
                <div>
                  <p style="font-size:12px;font-weight:600;color:var(--colors-grays-900, #181d27);margin:0">
                    ${exceptionSent ? "Books Bifurcation — Under Exception" : "Books Bifurcation"}
                  </p>
                  <p style="font-size:12px;color:var(--colors-grays-500, #717680);margin:0">
                    ${exceptionSent ? "Amounts pending exception resolution" : "Book entries split across subsystems"}
                  </p>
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
                  ${bookEntries.length > 0 ? bookEntries.map((e) => `
                    <tr style="border-bottom:1px solid var(--colors-grays-100, #f5f5f5)">
                      <td style="padding:12px 18px">${SubsystemTag(e.subsystem)}</td>
                      <td style="padding:12px 18px;font-size:12px;color:var(--colors-grays-900, #181d27)">${escHtml(e.reference)}</td>
                      <td style="padding:12px 18px;font-size:12px;color:var(--colors-grays-700, #414651)">${escHtml(e.glAccount)}</td>
                      <td style="padding:12px 18px;font-size:12px;color:var(--colors-grays-700, #414651)">${escHtml(e.postingDate)}</td>
                      <td style="padding:12px 18px;text-align:right;font-size:12px;font-weight:600;color:var(--colors-grays-900, #181d27)">${formatCurrency(e.amount)}</td>
                    </tr>
                  `).join("") : `
                    <tr>
                      <td colspan="5" style="padding:32px 18px;text-align:center;font-size:12px;color:var(--colors-grays-400, #a4a7ae)">
                        No book entries recorded for this unmatched transaction
                      </td>
                    </tr>
                  `}
                </tbody>
              </table>
            </section>

            <!-- Remark box: only shown for Partial Match (removed for Unmatched, Send for Exception removed for both) -->
            ${!exceptionSent && isPartialMatch ? `
            <div style="background:var(--card, #fff);border:1px solid var(--colors-grays-200, #e9eaeb);border-radius:12px;padding:16px 18px;margin-top:12px">
              <label style="display:block;font-size:12px;font-weight:500;color:var(--colors-grays-700, #414651);margin-bottom:8px">
                Remark
              </label>
              <textarea id="comp-exception-remark-input" placeholder="Enter remark…" rows="3" style="width:100%;border:1px solid var(--colors-grays-300, #d5d7da);border-radius:8px;padding:10px 12px;font-family:${F};font-size:12px;color:var(--colors-grays-900, #181d27);background:var(--card, #fff);resize:vertical;outline:none;box-sizing:border-box">${escHtml(localState.exceptionRemark)}</textarea>
            </div>` : ""}
          </div>
        </div>

        <!-- Difference Callout Banner -->
        <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 20px;background:var(--card, #fff);border:1px solid ${!hasMismatch ? "var(--colors-success-200, #abefc6)" : isLargeMismatch ? "var(--colors-error-200, #fecdca)" : "var(--colors-warnings-200, #feee95)"};border-radius:12px">
          <div style="display:flex;align-items:center;gap:10px">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${!hasMismatch ? "var(--colors-success-600, #079455)" : isLargeMismatch ? "var(--colors-error-600, #d92d20)" : "var(--colors-warnings-600, #ca8504)"}" stroke-width="2">
              ${!hasMismatch ? `<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>` : `<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>`}
            </svg>
            <span style="font-size:12px;font-weight:500;color:var(--colors-grays-600, #535862)">
              ${hasMismatch ? "Net difference between 26AS and books" : "26AS and books reconcile fully"}
            </span>
          </div>
          <span style="font-size:16px;font-weight:600;color:${!hasMismatch ? "var(--colors-success-700, #067647)" : isLargeMismatch ? "var(--colors-error-700, #b42318)" : "var(--colors-warnings-700, #a15c07)"}">
            ${formatCurrency(Math.abs(diff))}
          </span>
        </div>

        <!-- Bottom Action Bar -->
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;background:${exceptionSent ? "var(--colors-error-50, #fef3f2)" : "var(--card, #fff)"};border:1px solid ${exceptionSent ? "var(--colors-error-200, #fecdca)" : "var(--colors-grays-200, #e9eaeb)"};border-radius:12px">
          <p style="font-size:12px;color:${exceptionSent ? "var(--colors-error-600, #d92d20)" : "var(--colors-grays-500, #717680)"};margin:0">
            ${exceptionSent ? "Exception filed. This record has been escalated for review." : isUnmatched ? "Unmatched record details against Form 26AS." : "Review the bifurcation against 26AS. This action cannot be undone."}
          </p>

          ${!exceptionSent ? `
            <div style="display:flex;gap:10px;flex-shrink:0">
              ${isUnmatched ? `
                <button id="comp-bottom-back-btn" style="display:inline-flex;align-items:center;gap:7px;background:transparent;color:var(--colors-grays-700, #414651);border:1px solid var(--colors-grays-300, #d5d7da);border-radius:9999px;padding:9px 20px;font-size:12px;font-weight:500;cursor:pointer">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
                  Back to list
                </button>
              ` : isPartialMatch ? `
                <button id="comp-approve-btn" style="display:inline-flex;align-items:center;gap:7px;background:var(--colors-primary-600, #0042b7);color:#fff;border:none;border-radius:9999px;padding:9px 22px;font-size:12px;font-weight:600;cursor:pointer">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
                  Submit
                </button>
              ` : `
                <button id="comp-manual-match-btn" style="display:inline-flex;align-items:center;gap:7px;background:transparent;color:var(--colors-grays-700, #414651);border:1px solid var(--colors-grays-300, #d5d7da);border-radius:9999px;padding:9px 20px;font-size:12px;font-weight:500;cursor:pointer">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M6 9v12"/><path d="M13 6h3a2 2 0 0 1 2 2v7"/></svg>
                  Manual Matching
                </button>
                <button id="comp-approve-btn" style="display:inline-flex;align-items:center;gap:7px;background:var(--colors-success-600, #079455);color:#fff;border:none;border-radius:9999px;padding:9px 20px;font-size:12px;font-weight:500;cursor:pointer">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                  Approve
                </button>
              `}
            </div>
          ` : `
            <span style="display:inline-flex;align-items:center;gap:6px;background:var(--colors-error-100, #fee4e2);border:1px solid var(--colors-error-300, #fca5a5);border-radius:9999px;padding:7px 16px;font-size:12px;font-weight:500;color:var(--colors-error-700, #b42318)">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              Exception Filed
            </span>
          `}
        </div>

      </main>

      <!-- Manual Matching Modal -->
      ${localState.showManualMatch ? buildManualMatchModalHTML(t, data26AS, bookEntries) : ""}
    </div>`;
  }

  function buildManualMatchModalHTML(t, data26AS, bookEntries) {
    const F = "var(--font-noto-sans, sans-serif)";
    const matchedEntries = localState.matchedEntries;
    const manualAmounts = localState.manualAmounts;

    const matchedTotal = bookEntries
      .filter((e) => matchedEntries.has(e.reference))
      .reduce((sum, e) => sum + (parseFloat(manualAmounts[e.reference] ?? e.amount.toString()) || 0), 0);
    const remaining = data26AS.amount - matchedTotal;
    const isBalanced = Math.abs(remaining) < 1;

    return `
    <div id="comp-modal-backdrop" style="position:fixed;inset:0;background:rgba(0,0,0,0.45);display:flex;align-items:center;justify-content:center;z-index:60;padding:16px">
      <div style="background:var(--card, #fff);border-radius:12px;width:100%;max-width:720px;max-height:88vh;overflow-y:auto;box-shadow:0 24px 64px rgba(0,0,0,0.18)">

        <!-- Header -->
        <div style="display:flex;align-items:center;justify-content:space-between;padding:20px 24px;border-bottom:1px solid var(--colors-grays-200, #e9eaeb)">
          <div style="display:flex;align-items:center;gap:12px">
            <div style="width:36px;height:36px;border-radius:8px;background:var(--colors-primary-25, #edf3fd);display:flex;align-items:center;justify-content:center">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--colors-primary-600, #0042b7)" stroke-width="2"><circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M6 9v12"/><path d="M13 6h3a2 2 0 0 1 2 2v7"/></svg>
            </div>
            <div>
              <h2 style="font-family:${F};font-size:16px;font-weight:600;color:var(--colors-grays-900, #181d27);margin:0">Manual Matching</h2>
              <p style="font-family:${F};font-size:12px;color:var(--colors-grays-500, #717680);margin:2px 0 0">
                Match book entries against the 26AS amount for ${escHtml(t.customerName)}
              </p>
            </div>
          </div>
          <button id="comp-modal-close" style="width:32px;height:32px;border:none;background:transparent;border-radius:8px;display:flex;align-items:center;justify-content:center;cursor:pointer">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--colors-grays-500, #717680)" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <!-- Body -->
        <div style="padding:20px 24px;display:flex;flex-direction:column;gap:20px">
          <!-- 26AS ref amount -->
          <div style="display:flex;align-items:center;justify-content:space-between;padding:14px 18px;background:var(--colors-primary-25, #edf3fd);border:1px solid var(--colors-primary-200, #99baf5);border-radius:10px">
            <div style="display:flex;align-items:center;gap:10px">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--colors-primary-600, #0042b7)" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              <div>
                <p style="font-family:${F};font-size:12px;color:var(--colors-primary-600, #0042b7);margin:0;font-weight:500">26AS Amount (to match against)</p>
                <p style="font-family:${F};font-size:12px;color:var(--colors-primary-500, #0053e5);margin:2px 0 0">TAN: ${escHtml(t.tan)} · ${escHtml(data26AS.section)}</p>
              </div>
            </div>
            <span style="font-family:${F};font-size:24px;font-weight:600;color:var(--colors-primary-700, #003289)">${formatCurrency(data26AS.amount)}</span>
          </div>

          <!-- Entries list -->
          <div>
            <p style="font-family:${F};font-size:12px;font-weight:600;color:var(--colors-grays-700, #414651);margin:0 0 10px">
              Book Entries — select entries and adjust amounts to match
            </p>
            <div style="display:flex;flex-direction:column;gap:8px">
              ${bookEntries.map((entry) => {
                const isSelected = matchedEntries.has(entry.reference);
                const editAmt = manualAmounts[entry.reference] ?? entry.amount.toString();
                return `
                <div style="display:flex;align-items:center;gap:12px;padding:14px 16px;border:1px solid ${isSelected ? "var(--colors-primary-300, #6695ee)" : "var(--colors-grays-200, #e9eaeb)"};border-radius:8px;background:${isSelected ? "var(--colors-primary-25, #edf3fd)" : "var(--card, #fff)"}">
                  <button class="comp-entry-checkbox" data-ref="${entry.reference}" style="width:18px;height:18px;border-radius:4px;border:2px solid ${isSelected ? "var(--colors-primary-500, #0053e5)" : "var(--colors-grays-300, #d5d7da)"};background:${isSelected ? "var(--colors-primary-500, #0053e5)" : "transparent"};display:flex;align-items:center;justify-content:center;flex-shrink:0;cursor:pointer;padding:0">
                    ${isSelected ? `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>` : ""}
                  </button>
                  <div style="flex:1;min-width:0">
                    <div style="display:flex;align-items:center;gap:8px;margin-bottom:2px">
                      ${SubsystemTag(entry.subsystem)}
                      <span style="font-family:${F};font-size:12px;color:var(--colors-grays-600, #535862)">${escHtml(entry.reference)}</span>
                      <span style="font-family:${F};font-size:12px;color:var(--colors-grays-400, #a4a7ae)">GL ${escHtml(entry.glAccount)}</span>
                    </div>
                    <span style="font-family:${F};font-size:12px;color:var(--colors-grays-400, #a4a7ae)">${escHtml(entry.postingDate)}</span>
                  </div>
                  <div style="text-align:right;flex-shrink:0">
                    <p style="font-family:${F};font-size:12px;color:var(--colors-grays-400, #a4a7ae);margin:0 0 2px">Book amount</p>
                    <p style="font-family:${F};font-size:12px;font-weight:600;color:var(--colors-grays-700, #414651);margin:0">${formatCurrency(entry.amount)}</p>
                  </div>
                  <div style="flex-shrink:0;min-width:130px">
                    <p style="font-family:${F};font-size:12px;color:var(--colors-grays-400, #a4a7ae);margin:0 0 4px;text-align:right">Match amount</p>
                    <div style="position:relative">
                      <span style="position:absolute;left:10px;top:50%;transform:translateY(-50%);font-family:${F};font-size:12px;color:var(--colors-grays-500, #717680)">₹</span>
                      <input type="number" class="comp-entry-input" data-ref="${entry.reference}" ${!isSelected ? "disabled" : ""} value="${escHtml(editAmt)}" style="width:100%;height:34px;border:1px solid ${isSelected ? "var(--colors-primary-400, #3375ea)" : "var(--colors-grays-200, #e9eaeb)"};border-radius:6px;padding:0 10px 0 24px;font-family:${F};font-size:12px;font-weight:600;color:${isSelected ? "var(--colors-primary-700, #003289)" : "var(--colors-grays-400, #a4a7ae)"};background:${isSelected ? "var(--card, #fff)" : "var(--colors-grays-50, #fafafa)"};outline:none;box-sizing:border-box;text-align:right;opacity:${isSelected ? 1 : 0.6}" />
                    </div>
                  </div>
                </div>`;
              }).join("")}
            </div>
          </div>

          <!-- Totals -->
          ${matchedEntries.size > 0 ? `
          <div style="padding:14px 18px;background:${isBalanced ? "var(--colors-success-50, #ecfdf3)" : "var(--colors-grays-50, #fafafa)"};border:1px solid ${isBalanced ? "var(--colors-success-200, #abefc6)" : "var(--colors-grays-200, #e9eaeb)"};border-radius:10px">
            <div style="display:flex;justify-content:space-between;margin-bottom:8px">
              <span style="font-family:${F};font-size:12px;color:var(--colors-grays-600, #535862)">26AS Amount</span>
              <span style="font-family:${F};font-size:12px;font-weight:600;color:var(--colors-primary-700, #003289)">${formatCurrency(data26AS.amount)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;margin-bottom:8px">
              <span style="font-family:${F};font-size:12px;color:var(--colors-grays-600, #535862)">Matched Book Total (${matchedEntries.size} ${matchedEntries.size === 1 ? "entry" : "entries"})</span>
              <span style="font-family:${F};font-size:12px;font-weight:600;color:var(--colors-grays-900, #181d27)">${formatCurrency(matchedTotal)}</span>
            </div>
            <div style="height:1px;background:${isBalanced ? "var(--colors-success-200, #abefc6)" : "var(--colors-grays-200, #e9eaeb)"};margin-bottom:8px"></div>
            <div style="display:flex;justify-content:space-between;align-items:center">
              <div style="display:flex;align-items:center;gap:6px">
                <span style="font-family:${F};font-size:12px;font-weight:500;color:${isBalanced ? "var(--colors-success-700, #067647)" : "var(--colors-grays-600, #535862)"}">
                  ${isBalanced ? "Fully balanced" : remaining > 0 ? "Remaining to match" : "Over-matched"}
                </span>
              </div>
              <span style="font-family:${F};font-size:16px;font-weight:600;color:${isBalanced ? "var(--colors-success-700, #067647)" : remaining > 0 ? "var(--colors-warnings-700, #a15c07)" : "var(--colors-error-700, #b42318)"}">
                ${isBalanced ? "—" : formatCurrency(Math.abs(remaining))}
              </span>
            </div>
          </div>` : ""}
        </div>

        <!-- Footer -->
        <div style="display:flex;gap:10px;justify-content:flex-end;padding:16px 24px;border-top:1px solid var(--colors-grays-200, #e9eaeb)">
          <button id="comp-modal-cancel" style="display:inline-flex;align-items:center;background:transparent;color:var(--colors-grays-700, #414651);border:1px solid var(--colors-grays-300, #d5d7da);border-radius:9999px;padding:9px 20px;font-family:${F};font-size:12px;font-weight:500;cursor:pointer">Cancel</button>
          <button id="comp-modal-confirm" ${matchedEntries.size === 0 ? "disabled" : ""} style="display:inline-flex;align-items:center;gap:7px;background:${matchedEntries.size > 0 ? "var(--colors-primary-500, #0053e5)" : "var(--colors-grays-200, #e9eaeb)"};color:${matchedEntries.size > 0 ? "#fff" : "var(--colors-grays-400, #a4a7ae)"};border:none;border-radius:9999px;padding:9px 20px;font-family:${F};font-size:12px;font-weight:500;cursor:${matchedEntries.size > 0 ? "pointer" : "not-allowed"}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> Confirm Match
          </button>
        </div>
      </div>
    </div>`;
  }

  function bindEvents(t) {
    const backBtn = document.getElementById("comp-back-btn");
    if (backBtn) {
      backBtn.addEventListener("click", () => AppState.navigate("summary"));
    }

    // Inline remark input (for Partial Match)
    const exceptionInput = document.getElementById("comp-exception-remark-input");
    if (exceptionInput) {
      exceptionInput.addEventListener("input", (e) => {
        localState.exceptionRemark = e.target.value;
      });
    }

    // Bottom back button for unmatched cases
    const bottomBackBtn = document.getElementById("comp-bottom-back-btn");
    if (bottomBackBtn) {
      bottomBackBtn.addEventListener("click", () => {
        AppState.navigate("summary");
      });
    }

    // Submit / Approve button
    const approveBtn = document.getElementById("comp-approve-btn");
    if (approveBtn) {
      approveBtn.addEventListener("click", () => {
        const remark = (localState.exceptionRemark || "").trim();
        if (remark && typeof QueuePage !== "undefined" && QueuePage.addRemarkForRecord) {
          QueuePage.addRemarkForRecord(t.id, "maker", remark);
        }
        AppState.set("approvedIds", new Set([...AppState.get("approvedIds"), t.id]));
        AppState.set("matchedIds", new Set([...AppState.get("matchedIds"), t.id]));
        AppState.navigate("summary");
      });
    }

    // Manual match button
    const manualBtn = document.getElementById("comp-manual-match-btn");
    if (manualBtn) {
      manualBtn.addEventListener("click", () => {
        localState.showManualMatch = true;
        render();
      });
    }

    // Modal close / cancel
    const modalClose = document.getElementById("comp-modal-close");
    const modalCancel = document.getElementById("comp-modal-cancel");
    if (modalClose) modalClose.addEventListener("click", () => { localState.showManualMatch = false; render(); });
    if (modalCancel) modalCancel.addEventListener("click", () => { localState.showManualMatch = false; render(); });

    // Checkbox toggles in modal
    document.querySelectorAll(".comp-entry-checkbox").forEach((box) => {
      box.addEventListener("click", (e) => {
        const ref = e.currentTarget.getAttribute("data-ref");
        if (localState.matchedEntries.has(ref)) localState.matchedEntries.delete(ref);
        else localState.matchedEntries.add(ref);
        render();
      });
    });

    // Inputs in modal
    document.querySelectorAll(".comp-entry-input").forEach((inp) => {
      inp.addEventListener("input", (e) => {
        const ref = e.currentTarget.getAttribute("data-ref");
        localState.manualAmounts[ref] = e.target.value;
        const backdrop = document.getElementById("comp-modal-backdrop");
        if (backdrop) {
          // Re-render modal running totals without losing focus if possible
          render();
        }
      });
    });

    // Confirm match modal button
    const modalConfirm = document.getElementById("comp-modal-confirm");
    if (modalConfirm) {
      modalConfirm.addEventListener("click", () => {
        localState.showManualMatch = false;
        AppState.set("matchedIds", new Set([...AppState.get("matchedIds"), t.id]));
        AppState.set("approvedIds", new Set([...AppState.get("approvedIds"), t.id]));
        render();
      });
    }
  }

  return { render };
})();
