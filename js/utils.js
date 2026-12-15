/**
 * utils.js — Utility functions
 * Ported from React app helpers
 */

// ── Currency formatting (en-IN, INR) ──────────────────────────────────────
function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
  }).format(amount);
}

// ── Time formatting ───────────────────────────────────────────────────────
function fmtTime(d) {
  return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}

function fmtDateTime(d) {
  const date = d.toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" });
  const time = d.toLocaleTimeString("en-IN", { hour:"2-digit", minute:"2-digit" });
  return `${date}, ${time}`;
}

// ── GCP Date formatting (DD Month YYYY (hh:mm am/pm)) ────────────────────
function formatGcpDate(d = new Date()) {
  if (typeof d === "string") d = new Date(d);
  const day = String(d.getDate()).padStart(2, "0");
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const month = monthNames[d.getMonth()];
  const year = d.getFullYear();
  let hours = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, "0");
  const ampm = hours >= 12 ? "pm" : "am";
  hours = hours % 12;
  hours = hours ? hours : 12;
  const hoursStr = String(hours).padStart(2, "0");
  return `${day} ${month} ${year} (${hoursStr}:${minutes} ${ampm})`;
}

// ── File size formatting ───────────────────────────────────────────────────
function fmtSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// ── Date formatting for table cells ───────────────────────────────────────
function fmtDate(dateStr) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric"
  });
}

// ── Get today's label ─────────────────────────────────────────────────────
function todayLabel() {
  return new Date().toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" });
}

// ── Escape HTML to prevent XSS ───────────────────────────────────────────
function escHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ── Debounce ─────────────────────────────────────────────────────────────
function debounce(fn, delay) {
  let t;
  return function(...args) {
    clearTimeout(t);
    t = setTimeout(() => fn.apply(this, args), delay);
  };
}

// ── Get status badge class ────────────────────────────────────────────────
function getStatusClass(status) {
  switch (status) {
    case "Fully Matched":    return "status-fully-matched";
    case "Manually Matched": return "status-manually-matched";
    case "Partial Match":    return "status-partial-match";
    case "Unmatched":        return "status-unmatched";
    default:                  return "";
  }
}

// ── Render status badge HTML ───────────────────────────────────────────────
function renderStatusBadge(status) {
  const cls = getStatusClass(status);
  return `<span class="status-text ${cls}">
    <span class="status-text-dot"></span>
    ${escHtml(status)}
  </span>`;
}

// ── Render issue badge HTML ────────────────────────────────────────────────
function renderIssueBadge(issueType) {
  if (!issueType) return `<span style="color:var(--colors-grays-400)">—</span>`;
  let cls = "";
  switch (issueType) {
    case "Amount Mismatch":   cls = "issue-amount-mismatch"; break;
    case "Missing in Books":  cls = "issue-missing-books"; break;
    case "Missing in 26AS":
    case "Missing in 26AS/168": cls = "issue-missing-26as"; break;
    case "TAN Mismatch":      cls = "issue-tan-mismatch"; break;
  }
  return `<span class="issue-badge ${cls}">${escHtml(issueType)}</span>`;
}

// ── Render subsystem tag HTML ─────────────────────────────────────────────
function renderSubsystemTag(name) {
  let cls = "subsystem-gl";
  const n = (name || "").toLowerCase();
  if (n === "lending")  cls = "subsystem-lending";
  if (n === "leasing")  cls = "subsystem-leasing";
  if (n === "treasury") cls = "subsystem-treasury";
  const dotColor = {
    lending:  "var(--colors-primary-700)",
    leasing:  "var(--colors-warnings-700)",
    treasury: "var(--colors-success-700)",
    gl:       "var(--colors-grays-700)",
  }[n] || "var(--colors-grays-700)";
  return `<span class="subsystem-tag ${cls}">
    <span style="width:5px;height:5px;border-radius:50%;background:${dotColor};flex-shrink:0;display:inline-block"></span>
    ${escHtml(name)}
  </span>`;
}

// ── Download CSV helper ───────────────────────────────────────────────────
function downloadCSV(filename, rows) {
  const escape = v => `"${String(v).replace(/"/g, '""')}"`;
  const csv = rows.map(r => r.map(escape).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// ── Close dropdowns on outside click ─────────────────────────────────────
function closeOnOutsideClick(el, callback) {
  function handler(e) {
    if (el && !el.contains(e.target)) {
      callback();
      document.removeEventListener("mousedown", handler);
    }
  }
  document.addEventListener("mousedown", handler);
  return handler;
}

// ── Approval date for match summary ──────────────────────────────────────
function getApprovalDate(record) {
  const seed = parseInt(record.id, 10) || 1;
  const day = ((seed * 3) % 28) + 1;
  return `${String(day).padStart(2, "0")} July 2026`;
}

// ── Difference cell color class ───────────────────────────────────────────
function diffColorClass(diff) {
  if (diff === 0) return "diff-zero";
  if (Math.abs(diff) > 10000) return "diff-large";
  return "diff-small";
}
