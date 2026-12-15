/**
 * upload.js — Upload & Reconcile Pipeline Screen
 * Complete faithful port of the upload process screen from App.tsx (React source of truth).
 *
 * CRITICAL CORRECTIONS vs previous version:
 *  - Pipeline: 3-step numbered (26AS Upload / Matching / Dashboard) — NOT 5-step
 *  - Layout: 38%/62% flex — NOT 50/50 grid
 *  - Background: var(--card, #fff) white — NOT var(--colors-grays-50)
 *  - Header title: "Document Upload" — NOT "Upload & Reconcile"
 *  - Header subtitle: "Income Tax portal" — NOT "TDS Reconciliation Automation Engine"
 *  - File details card: left-panel above upload card when file selected
 *  - Upload card: dims (opacity 0.55) when uploading/uploaded/reconciling
 *  - Reset: inline "Reset Successful" toast text (animated, 3s)
 *  - File type hint: "PDF · XML · CSV — max 10 MB"
 *  - File accept: .pdf,.xml,.csv
 *  - FY badge shown in pipeline step 1 when not idle/error
 *  - Overall status pill in pipeline card header
 *  - Idle prompt below pipeline when stage === "idle"
 */

const UploadPage = (() => {
  // Upload FY is display-only, inferred (matches React's uploadFY = "2026-27")
  const UPLOAD_FY = "2026-27";

  let localState = {
    // Stages match React exactly: idle | uploading | uploaded | invalid | reconciling | done
    stage: "idle",
    pendingStage: null,      // Target stage waiting for manual reload click
    isReloading: false,      // Reloading spin state
    file: null,
    documentType: "Form 26AS",
    showDocDropdown: false,
    uploadAttempts: 0,       // React's uploadAttempt: 0→fails, 1+→succeeds
    uploadTime: null,        // Date when upload succeeded
    recoTime: null,          // Date when reconciliation completed
    resetSuccess: false,     // Inline reset toast (3s)
    resetSuccessTimer: null,
    recoTimer: null,         // setTimeout handle for reconciliation
  };

  function render() {
    const root = document.getElementById("screen-root");
    if (!root) return;
    root.innerHTML = buildHTML();
    bindEvents();
  }

  // ── Helpers ─────────────────────────────────────────────────────────
  function fmtTime(d) {
    if (!d) return "";
    return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  }
  function fmtSize(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  // ── Build the full page HTML ─────────────────────────────────────────
  // Matches React's uploadProcessScreen JSX structure exactly
  function buildHTML() {
    const stage = localState.stage;
    const file  = localState.file;
    const docType = localState.documentType;
    const docShort = docType === "Form 26AS" ? "26AS" : "168";

    // Overall pipeline status pill values
    const statusPill = buildStatusPill(stage);

    return `
    <style>
      @keyframes uploadFadeIn { from { opacity:0; transform:translateY(4px); } to { opacity:1; transform:translateY(0); } }
      @keyframes uploadSpin   { from { transform:rotate(0deg); } to { transform:rotate(360deg); } }
      @keyframes uploadPulse  { 0%,100% { opacity:1; } 50% { opacity:0.4; } }
      .upload-anim-spin { animation: uploadSpin 0.9s linear infinite; }
      .upload-anim-fade { animation: uploadFadeIn 0.2s ease; }
      .upload-anim-pulse { animation: uploadPulse 1s ease-in-out infinite; }
    </style>

    <!-- Page wrapper: white bg matching React -->
    <div style="min-height:100vh;background:var(--card,#fff);font-family:var(--font-noto-sans,sans-serif);max-width:100%;overflow-x:hidden">

      <!-- ── Header ── matches React header exactly -->
      <header style="background:var(--card,#fff);border-bottom:1px solid var(--colors-grays-200,#e9eaeb);padding:0 28px;height:64px;display:flex;align-items:center;gap:14px;position:sticky;top:0;z-index:20">
        <button id="upload-back-btn" style="display:inline-flex;align-items:center;gap:6px;background:transparent;border:none;color:var(--colors-grays-500,#717680);font-family:var(--font-noto-sans,sans-serif);font-size:12px;font-weight:500;cursor:pointer;padding:6px 0;flex-shrink:0">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          Back
        </button>
        <span style="width:1px;height:20px;background:var(--colors-grays-200,#e9eaeb);flex-shrink:0"></span>
        <div style="display:flex;align-items:center;gap:10px;flex:1">
          <div style="width:30px;height:30px;border-radius:8px;background:var(--colors-primary-500,#0053e5);display:flex;align-items:center;justify-content:center;flex-shrink:0">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
          </div>
          <div>
            <p style="font-size:16px;font-weight:600;color:var(--colors-grays-900,#181d27);margin:0;line-height:1.2">Document Upload</p>
            <p style="font-size:11px;color:var(--colors-grays-500,#717680);margin:0">Income Tax portal</p>
          </div>
        </div>
        <div id="notif-wrapper"></div>
      </header>

      <!-- ── Main: 38% / 62% flex layout matching React ── -->
      <main style="max-width:1060px;width:100%;box-sizing:border-box;margin:0 auto;padding:28px">
        <div style="display:flex;gap:24px;align-items:flex-start;flex-wrap:wrap">

          <!-- ── LEFT PANEL (38%) ── -->
          <div style="flex:0 0 38%;width:38%;display:flex;flex-direction:column;gap:16px">

            ${buildFileDetailsCard(file, stage, docType)}

            <!-- Upload card (dims when uploading/uploaded/reconciling) -->
            <div style="background:var(--card,#fff);border:1px solid var(--colors-grays-200,#e9eaeb);border-radius:12px;overflow:hidden;${["uploading","uploaded","reconciling"].includes(stage) ? "opacity:0.55;pointer-events:none;" : ""}transition:opacity 0.2s">

              <!-- Card header -->
              <div style="padding:14px 18px;border-bottom:1px solid var(--colors-grays-100,#f5f5f5);background:var(--colors-grays-50,#fafafa);display:flex;align-items:center;gap:10px">
                <div style="width:26px;height:26px;border-radius:6px;background:var(--colors-primary-25,#edf3fd);display:flex;align-items:center;justify-content:center">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--colors-primary-600,#0042b7)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                </div>
                <div>
                  <span style="display:block;font-size:12px;font-weight:600;color:var(--colors-grays-900,#181d27)">Upload ${docType} File</span>
                  <span style="display:block;font-size:11px;color:var(--colors-grays-500,#717680)">FY auto-detected from file</span>
                </div>
              </div>

              <div style="padding:18px">
                <!-- Document Type dropdown -->
                <div style="margin-bottom:16px">
                  <label style="display:block;font-size:12px;font-weight:500;color:var(--colors-grays-700,#414651);margin-bottom:6px">Document Type</label>
                  <div style="position:relative" id="doc-type-wrapper">
                    <button id="doc-type-btn" style="width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 14px;background:var(--card,#fff);border:1px solid var(--colors-grays-300,#d5d7da);border-radius:8px;font-size:12px;font-weight:500;color:var(--colors-grays-900,#181d27);cursor:pointer;outline:none;transition:border-color 0.12s">
                      <span id="doc-type-label">${escHtml(localState.documentType)}</span>
                      <svg id="doc-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--colors-grays-500,#717680)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="transition:transform 0.15s;flex-shrink:0"><polyline points="6 9 12 15 18 9"/></svg>
                    </button>
                    <div id="doc-dropdown" style="display:none;position:absolute;top:calc(100% + 4px);left:0;right:0;background:var(--card,#fff);border:1px solid var(--colors-grays-200,#e9eaeb);border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,0.1);overflow:hidden;padding:4px;z-index:20">
                      ${buildDocTypeOption("Form 26AS", docType)}
                      ${buildDocTypeOption("Form 168", docType)}
                    </div>
                  </div>
                </div>

                <!-- Drop zone -->
                ${buildDropzone(file, stage, docType)}

                <!-- Upload CTA button -->
                ${buildUploadBtn(file, stage, docShort)}

                <!-- Reset row -->
                <div style="display:flex;align-items:center;gap:10px">
                  ${(() => {
                    const hasUploaded = !!localState.file || localState.stage !== "idle" || localState.uploadAttempts > 0;
                    return `<button id="reset-btn" ${!hasUploaded ? "disabled" : ""} style="background:none;border:none;padding:0;font-size:12px;font-weight:500;color:${hasUploaded ? "var(--colors-primary-600,#0042b7)" : "var(--colors-grays-400,#a4a7ae)"};cursor:${hasUploaded ? "pointer" : "not-allowed"};text-decoration:${hasUploaded ? "underline" : "none"};text-underline-offset:3px">Reset</button>`;
                  })()}
                  <span id="reset-success-msg" style="display:${localState.resetSuccess ? "inline-flex" : "none"};align-items:center;gap:5px;font-size:12px;color:var(--colors-success-700,#067647)" class="upload-anim-fade">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--colors-success-600,#079455)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                    Reset Successful
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- ── RIGHT PANEL (62%) ── -->
          <div style="flex:1;min-width:0">
            <div style="background:var(--card,#fff);border:1px solid var(--colors-grays-200,#e9eaeb);border-radius:12px;overflow:hidden">

              <!-- Pipeline card header -->
              <div style="padding:14px 20px;border-bottom:1px solid var(--colors-grays-100,#f5f5f5);background:var(--colors-grays-50,#fafafa);display:flex;align-items:center;gap:10px">
                <div style="width:28px;height:28px;border-radius:6px;background:var(--colors-warnings-50,#fefbe8);display:flex;align-items:center;justify-content:center">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--colors-warnings-600,#ca8504)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
                </div>
                <div style="flex:1">
                  <span style="display:block;font-size:12px;font-weight:600;color:var(--colors-grays-900,#181d27)">Reconciliation Pipeline</span>
                  <span style="display:block;font-size:11px;color:var(--colors-grays-500,#717680)">${docShort} upload → matching → dashboard</span>
                </div>
                <!-- Overall status pill & Reload Icon -->
                ${(() => {
                  const isReloadEnabled = stage !== "idle" && localState.uploadAttempts > 0;
                  return `
                    <div style="display:flex;align-items:center;gap:8px">
                      ${buildStatusPill(stage)}
                      <button id="pipeline-reload-btn" ${!isReloadEnabled ? "disabled" : ""}
                        title="${!isReloadEnabled ? "Upload a file to enable status reload" : localState.pendingStage ? "Click to reload and apply status update" : "Reload pipeline status"}"
                        style="position:relative;display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;background:${!isReloadEnabled ? "var(--colors-grays-100,#f5f5f5)" : localState.pendingStage ? "var(--colors-primary-50,#f0f5fe)" : "var(--card,#fff)"};border:1px solid ${!isReloadEnabled ? "var(--colors-grays-200,#e9eaeb)" : localState.pendingStage ? "var(--colors-primary-300,#84adff)" : "var(--colors-grays-300,#d5d7da)"};border-radius:6px;cursor:${!isReloadEnabled ? "not-allowed" : "pointer"};padding:0;opacity:${!isReloadEnabled ? "0.45" : "1"};transition:all 0.15s;color:${!isReloadEnabled ? "var(--colors-grays-400,#a4a7ae)" : localState.pendingStage ? "var(--colors-primary-600,#0042b7)" : "var(--colors-grays-600,#535862)"}">
                        <svg id="pipeline-reload-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"${localState.isReloading ? " class='upload-anim-spin'" : ""}>
                          <polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
                        </svg>
                        ${isReloadEnabled && localState.pendingStage ? `<span style="position:absolute;top:-2px;right:-2px;width:7px;height:7px;border-radius:50%;background:var(--colors-primary-500,#0053e5);border:1.5px solid #fff;animation:uploadPulse 1.2s infinite"></span>` : ""}
                      </button>
                    </div>`;
                })()}
              </div>

              <!-- 3-step timeline -->
              <div style="padding:22px">
                ${buildPipelineSteps(stage, file, docShort)}

                <!-- Idle prompt -->
                ${stage === "idle" ? buildIdlePrompt(docType) : ""}
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>`;
  }

  // ── File details card (left panel, shown when file selected) ──────────
  function buildFileDetailsCard(file, stage, docType) {
    if (!file) return "";

    const statusLabel = {
      idle:        "Pending",
      uploading:   "Upload in progress…",
      invalid:     "Invalid Format",
      uploaded:    "Uploaded",
      reconciling: "Reconciling…",
      done:        "Reconciled",
    }[stage] || "Pending";

    const statusColor = stage === "invalid" ? "var(--colors-error-700,#b42318)"
      : stage === "done" ? "var(--colors-success-700,#067647)"
      : "var(--colors-grays-900,#181d27)";

    const rows = [
      ["File name",    file.name],
      ["File size",    fmtSize(file.size)],
      ["Financial Year", `FY ${UPLOAD_FY}`],
      ["Upload status", statusLabel],
      ...(localState.uploadTime  ? [["Uploaded at",   fmtTime(localState.uploadTime)]]  : []),
      ...(localState.recoTime    ? [["Reconciled at", fmtTime(localState.recoTime)]]    : []),
    ];

    return `
      <div style="background:var(--card,#fff);border:1px solid var(--colors-grays-200,#e9eaeb);border-radius:12px;overflow:hidden">
        <div style="padding:12px 16px;border-bottom:1px solid var(--colors-grays-100,#f5f5f5);background:var(--colors-grays-50,#fafafa);display:flex;align-items:center;gap:8px">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--colors-grays-400,#a4a7ae)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          <span style="font-size:12px;font-weight:600;color:var(--colors-grays-700,#414651)">File Details</span>
        </div>
        <div style="padding:14px 16px;display:flex;flex-direction:column;gap:9px">
          ${rows.map(([label, value]) => `
            <div style="display:flex;justify-content:space-between;gap:12px">
              <span style="font-size:11px;color:var(--colors-grays-500,#717680);white-space:nowrap">${escHtml(label)}</span>
              <span style="font-size:11px;font-weight:500;color:${label === "Upload status" ? statusColor : "var(--colors-grays-900,#181d27)"};text-align:right;word-break:break-all">${escHtml(value)}</span>
            </div>`).join("")}
        </div>
      </div>`;
  }

  // ── Drop zone ─────────────────────────────────────────────────────────
  function buildDropzone(file, stage, docType) {
    if (file) {
      return `
        <div id="dropzone" style="border:2px dashed var(--colors-success-400,#32d583);border-radius:10px;background:var(--colors-success-50,#ecfdf3);padding:24px 16px;text-align:center;cursor:pointer;transition:all 0.15s;margin-bottom:16px">
          <input type="file" id="file-input" accept=".pdf,.xml,.csv" style="display:none">
          <div style="width:36px;height:36px;border-radius:50%;background:var(--colors-success-100,#dcfae6);display:flex;align-items:center;justify-content:center;margin:0 auto 8px">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--colors-success-600,#079455)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          </div>
          <span style="display:block;font-size:12px;font-weight:600;color:var(--colors-success-700,#067647);margin-bottom:3px">${escHtml(file.name)}</span>
          <span style="display:block;font-size:11px;color:var(--colors-grays-400,#a4a7ae)">${fmtSize(file.size)} · Click to replace</span>
        </div>`;
    }
    return `
      <div id="dropzone" style="border:2px dashed var(--colors-grays-300,#d5d7da);border-radius:10px;background:var(--colors-grays-50,#fafafa);padding:24px 16px;text-align:center;cursor:pointer;transition:all 0.15s;margin-bottom:16px">
        <input type="file" id="file-input" accept=".pdf,.xml,.csv" style="display:none">
        <div style="width:36px;height:36px;border-radius:50%;background:var(--colors-grays-100,#f5f5f5);display:flex;align-items:center;justify-content:center;margin:0 auto 10px">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--colors-grays-400,#a4a7ae)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
        </div>
        <span style="display:block;font-size:12px;font-weight:600;color:var(--colors-grays-700,#414651);margin-bottom:4px">Drag &amp; drop your ${escHtml(docType)} file</span>
        <span style="display:block;font-size:11px;color:var(--colors-grays-400,#a4a7ae);margin-bottom:8px">or click to browse</span>
        <span style="font-size:10px;color:var(--colors-grays-400,#a4a7ae);padding:3px 8px;border-radius:3px;background:var(--colors-grays-100,#f5f5f5)">PDF · XML · CSV — max 10 MB</span>
      </div>`;
  }

  // ── Upload CTA button ─────────────────────────────────────────────────
  function buildUploadBtn(file, stage, docShort) {
    const isUploading = stage === "uploading";
    const isActive    = !!file && !isUploading;
    const bg          = isActive ? "var(--colors-primary-500,#0053e5)" : "var(--colors-grays-200,#e9eaeb)";
    const color       = isActive ? "#fff" : "var(--colors-grays-400,#a4a7ae)";
    const cursor      = isActive ? "pointer" : "not-allowed";

    return `
      <button id="upload-btn" ${!isActive ? "disabled" : ""}
        style="width:100%;height:40px;display:flex;align-items:center;justify-content:center;gap:8px;background:${bg};color:${color};border:none;border-radius:9999px;font-size:12px;font-weight:600;cursor:${cursor};transition:background 0.15s;margin-bottom:10px">
        ${isUploading
          ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="upload-anim-spin"><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/></svg> Upload in progress…`
          : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg> Upload ${docShort}`}
      </button>`;
  }

  // ── Document type option in dropdown ─────────────────────────────────
  function buildDocTypeOption(opt, currentType) {
    const isActive = currentType === opt;
    return `
      <button data-doctype="${escHtml(opt)}" class="upload-doctype-opt"
        style="display:flex;align-items:center;gap:8px;width:100%;padding:9px 12px;background:${isActive ? "var(--colors-primary-25,#edf3fd)" : "transparent"};border:none;border-radius:6px;cursor:pointer;font-size:12px;font-weight:${isActive ? "600" : "400"};color:${isActive ? "var(--colors-primary-700,#003289)" : "var(--colors-grays-700,#414651)"};text-align:left">
        ${isActive ? `<span style="width:6px;height:6px;border-radius:50%;background:var(--colors-primary-500,#0053e5);flex-shrink:0"></span>` : ""}
        ${escHtml(opt)}
      </button>`;
  }

  // ── Overall status pill (right side of pipeline card header) ─────────
  // Matches React's pill logic exactly
  function buildStatusPill(stage) {
    const cfg = {
      idle:        { bg:"var(--colors-grays-50,#fafafa)",     border:"var(--colors-grays-200,#e9eaeb)",   dot:"var(--colors-grays-400,#a4a7ae)",        text:"var(--colors-grays-500,#717680)",       label:"Not started",       pulse:false },
      uploading:   { bg:"var(--colors-grays-50,#fafafa)",     border:"var(--colors-grays-200,#e9eaeb)",   dot:"var(--colors-grays-400,#a4a7ae)",        text:"var(--colors-grays-500,#717680)",       label:"Uploading…",        pulse:true  },
      invalid:     { bg:"var(--colors-error-50,#fef3f2)",     border:"var(--colors-error-200,#fecdca)",   dot:"var(--colors-error-500,#f04438)",        text:"var(--colors-error-700,#b42318)",       label:"Invalid Format",    pulse:false },
      uploaded:    { bg:"var(--colors-warnings-50,#fefbe8)",  border:"var(--colors-warnings-200,#feee95)",dot:"var(--colors-warnings-500,#eaaa08)",     text:"var(--colors-warnings-700,#a15c07)",    label:"Upload Complete",   pulse:false },
      reconciling: { bg:"var(--colors-primary-25,#edf3fd)",   border:"var(--colors-primary-200,#99baf5)", dot:"var(--colors-primary-500,#0053e5)",      text:"var(--colors-primary-700,#003289)",     label:"Reconciling…",      pulse:true  },
      done:        { bg:"var(--colors-success-50,#ecfdf3)",   border:"var(--colors-success-200,#abefc6)", dot:"var(--colors-success-500,#17b26a)",      text:"var(--colors-success-700,#067647)",     label:"Reconciled",        pulse:false },
    }[stage] || {};

    return `
      <span style="display:inline-flex;align-items:center;gap:5px;padding:4px 11px;border-radius:9999px;flex-shrink:0;background:${cfg.bg};border:1px solid ${cfg.border}">
        <span style="width:5px;height:5px;border-radius:50%;flex-shrink:0;background:${cfg.dot}${cfg.pulse ? ";animation:uploadPulse 1s ease-in-out infinite" : ""}"></span>
        <span style="font-size:10px;font-weight:500;color:${cfg.text}">${cfg.label}</span>
      </span>`;
  }

  // ── 3-step pipeline (matches React's 3-step timeline exactly) ────────
  function buildPipelineSteps(stage, file, docShort) {
    const step1Invalid = stage === "invalid";

    const steps = [
      {
        n: 1,
        label: `${docShort} Upload`,
        done:   ["uploaded","reconciling","done"].includes(stage),
        active: stage === "uploading",
        error:  step1Invalid,
        detail: step1Invalid
          ? `Invalid format — ${escHtml(file?.name || "file")} does not match expected ${escHtml(localState.documentType)} structure`
          : (stage === "done" || stage === "uploaded" || stage === "reconciling")
          ? `${escHtml(file?.name || "file")} · FY ${UPLOAD_FY}${localState.uploadTime ? ` · ${fmtTime(localState.uploadTime)}` : ""}`
          : stage === "uploading" ? "Transfer in progress…" : "Waiting for file selection",
        showFYBadge:     !step1Invalid && stage !== "idle",
        showErrorBadge:  step1Invalid,
        showReuploadCTA: step1Invalid,
      },
      {
        n: 2,
        label: "Matching",
        done:   stage === "done",
        active: stage === "reconciling",
        error:  false,
        detail: stage === "done"
          ? `Reconciliation complete · ${localState.recoTime ? fmtTime(localState.recoTime) : ""}`
          : stage === "reconciling" ? "Matching 26AS entries to book records…" : "Pending upload",
        showReconcileCTA: stage === "uploaded",
      },
      {
        n: 3,
        label: "Dashboard",
        done:   stage === "done",
        active: false,
        error:  false,
        detail: stage === "done" ? "KPIs and exception table updated" : "Will refresh after reconciliation",
        showViewDashboardCTA: stage === "done",
      },
    ];

    return steps.map((step, i) => buildStepHTML(step, i, steps.length)).join("");
  }

  function buildStepHTML(step, i, total) {
    const isLast = i === total - 1;

    // Node colors & icon — matches React's step node logic
    const nodeBg = step.error ? "var(--colors-error-500,#f04438)"
      : step.done  ? "var(--colors-success-500,#17b26a)"
      : step.active ? "var(--colors-primary-500,#0053e5)"
      : "var(--colors-grays-100,#f5f5f5)";
    const nodeBorder = step.error ? "var(--colors-error-500,#f04438)"
      : step.done  ? "var(--colors-success-500,#17b26a)"
      : step.active ? "var(--colors-primary-400,#3375ea)"
      : "var(--colors-grays-200,#e9eaeb)";

    const nodeIcon = step.error
      ? `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`
      : step.done
      ? `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`
      : step.active
      ? `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="upload-anim-spin"><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/><line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/></svg>`
      : `<span style="font-size:11px;font-weight:600;color:var(--colors-grays-400,#a4a7ae)">${step.n}</span>`;

    const labelColor = step.error ? "var(--colors-error-700,#b42318)"
      : step.done  ? "var(--colors-success-700,#067647)"
      : step.active ? "var(--colors-primary-700,#003289)"
      : "var(--colors-grays-500,#717680)";

    const detailColor = step.error ? "var(--colors-error-600,#d92d20)" : "var(--colors-grays-400,#a4a7ae)";

    const connectorBg = step.done ? "var(--colors-success-300,#6ce9a6)" : "var(--colors-grays-200,#e9eaeb)";

    return `
      <div style="display:flex;gap:14px">
        <!-- Node + connector column -->
        <div style="display:flex;flex-direction:column;align-items:center;flex-shrink:0">
          <div style="width:32px;height:32px;border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center;background:${nodeBg};border:2px solid ${nodeBorder};transition:all 0.25s">
            ${nodeIcon}
          </div>
          ${!isLast ? `<div style="width:2px;flex:1;min-height:28px;margin:4px 0;background:${connectorBg};transition:background 0.3s"></div>` : ""}
        </div>

        <!-- Step content -->
        <div style="padding-bottom:${!isLast ? "20px" : "0"};padding-top:4px;flex:1;min-width:0">
          <!-- Label row -->
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:3px;flex-wrap:wrap">
            <span style="font-size:12px;font-weight:600;color:${labelColor};transition:color 0.2s">Step ${step.n} — ${step.label}</span>
            ${step.showFYBadge ? `<span style="display:inline-flex;align-items:center;padding:2px 8px;border-radius:9999px;background:var(--colors-primary-25,#edf3fd);border:1px solid var(--colors-primary-200,#99baf5);font-size:10px;font-weight:600;color:var(--colors-primary-700,#003289);white-space:nowrap">FY ${UPLOAD_FY}</span>` : ""}
            ${step.showErrorBadge ? `<span style="display:inline-flex;align-items:center;padding:2px 8px;border-radius:9999px;background:var(--colors-error-50,#fef3f2);border:1px solid var(--colors-error-200,#fecdca);font-size:10px;font-weight:600;color:var(--colors-error-700,#b42318);white-space:nowrap">Invalid Format</span>` : ""}
          </div>
          <!-- Detail text -->
          <span style="display:block;font-size:11px;color:${detailColor};line-height:1.5">${step.detail}</span>

          <!-- Re-upload CTA (step 1, error) -->
          ${step.showReuploadCTA ? `
            <button id="reupload-btn" style="margin-top:12px;display:inline-flex;align-items:center;gap:7px;background:var(--colors-error-500,#f04438);color:#fff;border:none;border-radius:9999px;padding:9px 20px;font-size:12px;font-weight:600;cursor:pointer;transition:background 0.12s">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              Re-upload
            </button>` : ""}

          <!-- Reconcile CTA (step 2, uploaded) -->
          ${step.showReconcileCTA ? `
            <button id="reconcile-btn" style="margin-top:12px;display:inline-flex;align-items:center;gap:7px;background:var(--colors-primary-500,#0053e5);color:#fff;border:none;border-radius:9999px;padding:9px 20px;font-size:12px;font-weight:600;cursor:pointer;transition:background 0.12s">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
              Reconcile Now
            </button>` : ""}

          <!-- View Dashboard CTA (step 3, done) -->
          ${step.showViewDashboardCTA ? `
            <button id="view-dashboard-btn" style="margin-top:12px;display:inline-flex;align-items:center;gap:7px;background:var(--colors-success-500,#17b26a);color:#fff;border:none;border-radius:9999px;padding:9px 20px;font-size:12px;font-weight:600;cursor:pointer;transition:background 0.12s">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
              View Dashboard
            </button>` : ""}
        </div>
      </div>`;
  }

  // ── Idle prompt below pipeline (matches React's idle alert) ──────────
  function buildIdlePrompt(docType) {
    return `
      <div style="margin-top:10px;padding:10px 14px;background:var(--colors-grays-50,#fafafa);border:1px solid var(--colors-grays-200,#e9eaeb);border-radius:8px;display:flex;align-items:center;gap:8px">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--colors-grays-400,#a4a7ae)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        <span style="font-size:12px;color:var(--colors-grays-500,#717680)">Upload a ${escHtml(docType)} file on the left to begin the pipeline.</span>
      </div>`;
  }

  // ── Event binding ─────────────────────────────────────────────────────
  function bindEvents() {
    // Back button
    document.getElementById("upload-back-btn")?.addEventListener("click", () => {
      AppState.navigate("summary");
    });

    // Document type dropdown toggle
    const docBtn  = document.getElementById("doc-type-btn");
    const docDrop = document.getElementById("doc-dropdown");
    const docChev = document.getElementById("doc-chevron");
    if (docBtn && docDrop) {
      docBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = docDrop.style.display !== "none";
        docDrop.style.display = open ? "none" : "block";
        if (docChev) docChev.style.transform = open ? "" : "rotate(180deg)";
        docBtn.style.borderColor = open ? "var(--colors-grays-300,#d5d7da)" : "var(--colors-primary-400,#3375ea)";
      });

      // Dropdown items
      docDrop.querySelectorAll(".upload-doctype-opt").forEach(btn => {
        btn.addEventListener("click", () => {
          localState.documentType = btn.dataset.doctype;
          docDrop.style.display = "none";
          if (docChev) docChev.style.transform = "";
          render(); // rebuild with new doctype
        });
        btn.addEventListener("mouseover", () => {
          if (btn.dataset.doctype !== localState.documentType)
            btn.style.background = "var(--colors-grays-50,#fafafa)";
        });
        btn.addEventListener("mouseout", () => {
          if (btn.dataset.doctype !== localState.documentType)
            btn.style.background = "transparent";
        });
      });

      // Close on outside click
      document.addEventListener("click", function closeDocDrop(e) {
        const wrapper = document.getElementById("doc-type-wrapper");
        if (wrapper && !wrapper.contains(e.target)) {
          docDrop.style.display = "none";
          if (docChev) docChev.style.transform = "";
          if (docBtn) docBtn.style.borderColor = "var(--colors-grays-300,#d5d7da)";
        }
      });
    }

    // Dropzone — drag & drop + click to browse
    const dropzone  = document.getElementById("dropzone");
    const fileInput = document.getElementById("file-input");
    if (dropzone && fileInput) {
      dropzone.addEventListener("click", (e) => {
        if (!e.target.closest("label")) fileInput.click();
      });
      dropzone.addEventListener("dragover", (e) => {
        e.preventDefault();
        dropzone.style.borderColor = "var(--colors-primary-400,#3375ea)";
        dropzone.style.background  = "var(--colors-primary-25,#edf3fd)";
      });
      dropzone.addEventListener("dragleave", () => {
        dropzone.style.borderColor = "";
        dropzone.style.background  = "";
      });
      dropzone.addEventListener("drop", (e) => {
        e.preventDefault();
        dropzone.style.borderColor = "";
        dropzone.style.background  = "";
        const file = e.dataTransfer.files[0];
        if (file) handleFileSelected(file);
      });
      fileInput.addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (file) handleFileSelected(file);
      });
    }

    // Upload button hover effect and click
    const uploadBtn = document.getElementById("upload-btn");
    if (uploadBtn) {
      uploadBtn.addEventListener("click", handleUpload);
      if (!uploadBtn.disabled) {
        uploadBtn.addEventListener("mouseover", () => uploadBtn.style.background = "var(--colors-primary-700,#003289)");
        uploadBtn.addEventListener("mouseout",  () => uploadBtn.style.background = "var(--colors-primary-500,#0053e5)");
      }
    }

    // Re-upload CTA
    document.getElementById("reupload-btn")?.addEventListener("click", handleReupload);

    // Reconcile Now CTA
    const reconcileBtn = document.getElementById("reconcile-btn");
    if (reconcileBtn) {
      reconcileBtn.addEventListener("mouseover", () => reconcileBtn.style.background = "var(--colors-primary-700,#003289)");
      reconcileBtn.addEventListener("mouseout",  () => reconcileBtn.style.background = "var(--colors-primary-500,#0053e5)");
      reconcileBtn.addEventListener("click", handleReconcile);
    }

    // View Dashboard CTA
    const dashBtn = document.getElementById("view-dashboard-btn");
    if (dashBtn) {
      dashBtn.addEventListener("mouseover", () => dashBtn.style.background = "var(--colors-success-700,#067647)");
      dashBtn.addEventListener("mouseout",  () => dashBtn.style.background = "var(--colors-success-500,#17b26a)");
      dashBtn.addEventListener("click", () => {
        AppState.set("recoState", "done");
        AppState.navigate("summary");
      });
    }

    // Reload pipeline status button
    const reloadBtn = document.getElementById("pipeline-reload-btn");
    if (reloadBtn) {
      reloadBtn.addEventListener("click", handleReloadPipeline);
      reloadBtn.addEventListener("mouseover", () => {
        reloadBtn.style.borderColor = "var(--colors-primary-400,#3375ea)";
      });
      reloadBtn.addEventListener("mouseout", () => {
        reloadBtn.style.borderColor = localState.pendingStage ? "var(--colors-primary-300,#84adff)" : "var(--colors-grays-300,#d5d7da)";
      });
    }

    // Reset button
    const resetBtn = document.getElementById("reset-btn");
    if (resetBtn) {
      resetBtn.addEventListener("mouseover", () => {
        if (!resetBtn.disabled) resetBtn.style.color = "var(--colors-primary-800,#001e6e)";
      });
      resetBtn.addEventListener("mouseout", () => {
        if (!resetBtn.disabled) resetBtn.style.color = "var(--colors-primary-600,#0042b7)";
      });
      resetBtn.addEventListener("click", handleReset);
    }
  }

  // ── Action handlers ───────────────────────────────────────────────────

  function handleFileSelected(file) {
    localState.file  = file;
    localState.stage = "idle"; // File selected but not yet uploaded
    AppState.addNotification(`File selected: ${file.name}`, "info", "upload", fmtSize(file.size));
    render();
  }

  function handleUpload() {
    if (!localState.file || localState.stage === "uploading") return;
    const attempt = localState.uploadAttempts + 1;
    localState.uploadAttempts = attempt;
    localState.stage = "uploading";
    localState.pendingStage = attempt === 1 ? "invalid" : "uploaded";
    AppState.set("uploadStage", "uploading");
    AppState.addNotification(
      "Upload in progress — click reload icon to fetch updated status", "info", "upload",
      `${localState.file.name}`
    );
    render();
  }

  function handleReupload() {
    localState.file = null;
    localState.stage = "idle";
    localState.pendingStage = null;
    AppState.set("uploadStage", "idle");
    AppState.addNotification("Re-upload initiated — please select a valid file", "info", "upload");
    render();
  }

  function handleReconcile() {
    localState.stage = "reconciling";
    localState.pendingStage = "done";
    AppState.set("uploadStage", "reconciling");
    AppState.set("recoState", "loading");
    AppState.addNotification(
      "Reconciliation in progress — click reload icon to fetch updated status", "info", "upload",
      "Matching 26AS entries against books…"
    );
    render();
  }

  function handleReloadPipeline() {
    if (localState.stage === "idle" || localState.uploadAttempts === 0 || localState.isReloading) return;
    localState.isReloading = true;
    const icon = document.getElementById("pipeline-reload-icon");
    if (icon) icon.classList.add("upload-anim-spin");

    setTimeout(() => {
      localState.isReloading = false;

      if (localState.pendingStage) {
        const nextStage = localState.pendingStage;
        localState.pendingStage = null;
        localState.stage = nextStage;
        AppState.set("uploadStage", nextStage);

        if (nextStage === "invalid") {
          AppState.addNotification(
            "Upload failed — invalid file format", "error", "upload",
            `${localState.file?.name} does not match expected ${localState.documentType} format`
          );
        } else if (nextStage === "uploaded") {
          localState.uploadTime = new Date();
          AppState.addNotification(
            "Upload complete — ready to reconcile", "success", "upload",
            `${localState.file?.name} · FY ${UPLOAD_FY}`
          );
        } else if (nextStage === "done") {
          localState.recoTime = new Date();
          AppState.set("recoState", "done");
          AppState.set("uploadMeta", { financialYears: [UPLOAD_FY], quarters: ["Q2", "Q3"] });
          AppState.addNotification(
            "Reconciliation complete — dashboard updated", "success", "summary",
            `FY ${UPLOAD_FY} · 10 records processed`
          );
        }
      } else {
        AppState.addNotification("Pipeline status up to date", "info", "upload");
      }
      render();
    }, 600);
  }

  function handleReset() {
    const hasUploaded = !!localState.file || localState.stage !== "idle" || localState.uploadAttempts > 0;
    if (!hasUploaded) return;
    if (localState.recoTimer) { clearTimeout(localState.recoTimer); localState.recoTimer = null; }
    localState.file = null;
    localState.documentType = "Form 26AS";
    localState.stage = "idle";
    localState.pendingStage = null;
    localState.isReloading = false;
    localState.uploadTime = null;
    localState.recoTime = null;
    localState.uploadAttempts = 0;
    localState.resetSuccess = true;
    AppState.set("uploadStage", "idle");
    AppState.set("recoState", "idle");
    AppState.addNotification("Pipeline reset — ready for new upload", "info", "upload");
    render();

    // Hide "Reset Successful" after 3s (matches React)
    if (localState.resetSuccessTimer) clearTimeout(localState.resetSuccessTimer);
    localState.resetSuccessTimer = setTimeout(() => {
      localState.resetSuccess = false;
      const msgEl = document.getElementById("reset-success-msg");
      if (msgEl) msgEl.style.display = "none";
    }, 3000);
  }

  return { render };
})();
