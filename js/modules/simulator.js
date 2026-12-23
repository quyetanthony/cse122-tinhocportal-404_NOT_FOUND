/**
 * Cách 1 (Mục 11): Mô phỏng thao tác phần mềm từng bước
 * Hỗ trợ: Word, Excel, PowerPoint, File Explorer (Windows), Chrome (Security), Scratch (Algorithm)
 * Used in student-practice-do.html & visitor-practice-preview.html
 */
(function () {
  window.THP = window.THP || {};
  window.THP.modules = window.THP.modules || {};

  const RIBBONS = {
    Word: {
      titlebarClass: "sw-word",
      appTitle: "BaoCao_CSE122.docx — Microsoft Word (Mô phỏng)",
      tabs: {
        Home: [
          { action: "select-title", label: "🖱️ Chọn dòng tiêu đề", shortcut: "Shift+End" },
          { action: "bold", label: "B In đậm", shortcut: "Ctrl+B" },
          { action: "center", label: "≡ Căn giữa", shortcut: "Ctrl+E" },
          { action: "justify", label: "☰ Căn đều", shortcut: "Ctrl+J" },
          { action: "heading1", label: "H1 Heading 1", shortcut: "Ctrl+Alt+1" },
        ],
        Insert: [
          { action: "insert-table", label: "⊞ Chèn Bảng (Table)", shortcut: "Alt+N+T" },
          { action: "insert-header", label: "⊟ Header & Footer", shortcut: "Alt+N+H" },
        ],
        Layout: [
          { action: "set-margins", label: "▭ Căn lề A4 chuẩn", shortcut: "Alt+P+M" },
        ],
        References: [
          { action: "insert-toc", label: "📑 Mục lục tự động (TOC)", shortcut: "Alt+S+T" },
        ],
      },
    },
    Excel: {
      titlebarClass: "sw-excel",
      appTitle: "BangDiem_CSE122.xlsx — Microsoft Excel (Mô phỏng)",
      tabs: {
        Home: [
          { action: "enter-values", label: "⌨️ Nhập 2 và 3 vào A1, A2", shortcut: "Enter" },
          { action: "format-number", label: "0.0 Định dạng số", shortcut: "Ctrl+Shift+1" },
          { action: "bold", label: "B In đậm tiêu đề", shortcut: "Ctrl+B" },
        ],
        Insert: [
          { action: "insert-chart", label: "📊 Biểu đồ cột (Chart)", shortcut: "Alt+F1" },
        ],
        Formulas: [
          { action: "autosum", label: "∑ AutoSum (=SUM)", shortcut: "Alt+=" },
          { action: "if-formula", label: "ƒx Hàm IF xếp loại", shortcut: "IF()" },
          { action: "vlookup", label: "🔎 Hàm VLOOKUP", shortcut: "VLOOKUP()" },
        ],
        Data: [
          { action: "filter", label: "🔽 Bộ lọc (Filter)", shortcut: "Ctrl+Shift+L" },
          { action: "sort-desc", label: "⬇ Sắp xếp Z→A", shortcut: "Alt+A+S+D" },
        ],
      },
    },
    PowerPoint: {
      titlebarClass: "sw-ppt",
      appTitle: "ThuyetTrinh_BTL20.pptx — Microsoft PowerPoint (Mô phỏng)",
      tabs: {
        Home: [
          { action: "select-slide", label: "🖼️ Chọn trang chiếu khung trái", shortcut: "Click" },
          { action: "new-slide", label: "➕ Slide mới", shortcut: "Ctrl+M" },
        ],
        Insert: [
          { action: "insert-smartart", label: "❖ Chèn SmartArt", shortcut: "Alt+N+M" },
        ],
        Design: [
          { action: "apply-theme", label: "🎨 Modern Blue Theme", shortcut: "Alt+G+H" },
        ],
        Transitions: [
          { action: "apply-fade", label: "✨ Hiệu ứng Fade", shortcut: "Alt+K" },
        ],
        SlideShow: [
          { action: "preview-show", label: "▶ Trình chiếu (F5)", shortcut: "F5" },
        ],
      },
    },
    "File Explorer": {
      titlebarClass: "sw-explorer",
      appTitle: "BaiTap_CSE122 — Windows File Explorer (Mô phỏng)",
      tabs: {
        Home: [
          { action: "open-folder", label: "📂 Mở thư mục bài tập", shortcut: "Enter" },
          { action: "new-folder", label: "📁 Tạo thư mục mới", shortcut: "Ctrl+Shift+N" },
        ],
        View: [
          { action: "sort-name", label: "🔤 Sort → Name (A–Z)", shortcut: "Alt+V+O" },
          { action: "show-ext", label: "📄 Hiện đuôi tệp", shortcut: "Alt+V+H" },
        ],
      },
    },
    Chrome: {
      titlebarClass: "sw-chrome",
      appTitle: "Google Chrome — Kiểm tra tên miền & An toàn web (Mô phỏng)",
      tabs: {
        Address: [
          { action: "enter-url", label: "🌐 Nhập https://example.org", shortcut: "Ctrl+L" },
          { action: "check-https", label: "🔒 Kiểm tra chứng chỉ HTTPS", shortcut: "Alt+D" },
        ],
        Tools: [
          { action: "extract-domain", label: "🔎 Xác định tên miền (example.org)", shortcut: "F12" },
          { action: "check-phishing", label: "🛡️ Quét liên kết giả mạo", shortcut: "Ctrl+Shift+I" },
        ],
      },
    },
    Scratch: {
      titlebarClass: "sw-scratch",
      appTitle: "VongLap_CSE122.sb3 — Scratch 3.0 (Mô phỏng)",
      tabs: {
        Control: [
          { action: "add-repeat", label: "🔁 Khối lặp lại 3 lần (repeat 3)", shortcut: "Drag" },
          { action: "add-wait", label: "⏱️ Khối đợi 1 giây", shortcut: "Drag" },
        ],
        Motion: [
          { action: "add-move", label: "🐾 Di chuyển 10 bước & Chạy", shortcut: "Space" },
          { action: "turn-right", label: "↪️ Xoay phải 15 độ", shortcut: "Drag" },
        ],
      },
    },
  };

  const SOFTWARE_ALIASES = {
    word: "Word",
    excel: "Excel",
    powerpoint: "PowerPoint",
    ppt: "PowerPoint",
    "file explorer": "File Explorer",
    windows: "File Explorer",
    os: "File Explorer",
    chrome: "Chrome",
    security: "Chrome",
    scratch: "Scratch",
    algorithm: "Scratch",
  };

  function resolveRibbonKey(software) {
    const raw = String(software || "").trim();
    if (!raw) return null;
    if (RIBBONS[raw]) return raw;
    return SOFTWARE_ALIASES[raw.toLowerCase()] || null;
  }

  function findActionTab(ribbon, action) {
    for (const [tabName, tools] of Object.entries(ribbon.tabs)) {
      if (tools.some((t) => t.action === action)) return tabName;
    }
    return null;
  }

  function getSupportedActions(ribbon) {
    const set = new Set();
    for (const tools of Object.values(ribbon.tabs)) {
      for (const tool of tools) set.add(tool.action);
    }
    return set;
  }

  function mountSimulator(rootEl, practice, options = {}) {
    if (!rootEl || !practice) return;
    const esc = window.THP.ui.escapeHtml;
    const swKey = resolveRibbonKey(practice.software);
    const ribbon = swKey ? RIBBONS[swKey] : null;
    const rawSteps = Array.isArray(practice.steps) ? practice.steps : [];

    // Guard: phần mềm chưa có mô phỏng hoặc danh sách bước không khớp hành động nào trên thanh công cụ
    if (!ribbon) {
      rootEl.innerHTML = `
        <div class="card">
          <div class="alert alert-warning">
            <span>⚠️</span>
            <div>
              <strong>Phần mềm "${esc(practice.software || "Chưa xác định")}" chưa có bộ mô phỏng tương tác.</strong>
              <p style="margin:0.35rem 0 0;">Vui lòng chọn bài thực hành thuộc các phần mềm đã hỗ trợ (Word, Excel, PowerPoint, File Explorer, Chrome, Scratch) hoặc liên hệ giảng viên để bổ sung kịch bản mô phỏng.</p>
            </div>
          </div>
        </div>`;
      return;
    }

    const supportedActions = getSupportedActions(ribbon);
    const steps = rawSteps.map((st) => {
      const inferredTab = st.tab && ribbon.tabs[st.tab] ? st.tab : findActionTab(ribbon, st.action);
      return { ...st, tab: inferredTab || st.tab || "" };
    });

    const unsupportedSteps = steps.filter((st) => !st.action || !supportedActions.has(st.action));
    if (!steps.length || unsupportedSteps.length > 0) {
      const seedMatch = (window.THP.SEED_DATA?.practices || []).find(
        (sp) => String(sp.id) === String(practice.id)
      );
      const canSyncSeed =
        seedMatch &&
        Array.isArray(seedMatch.steps) &&
        seedMatch.steps.every((st) => supportedActions.has(st.action));
      rootEl.innerHTML = `
        <div class="card">
          <div class="alert alert-warning">
            <span>⚠️</span>
            <div>
              <strong>Bài thực hành "${esc(practice.title)}" chưa khớp bộ thao tác mô phỏng của ${esc(swKey)}.</strong>
              <p style="margin:0.35rem 0 0;">Một số bước chưa gán đúng mã thao tác hợp lệ (${unsupportedSteps.map((s) => `<code>${esc(s.action || "trống")}</code>`).join(", ")}).${canSyncSeed ? " Có thể trình duyệt đang lưu bản dữ liệu mẫu cũ trong LocalStorage." : " Giảng viên vui lòng cập nhật lại danh sách bước trong mục Quản lý thực hành."}</p>
              ${canSyncSeed ? `<button type="button" class="btn btn-sm btn-primary mt-2" id="sim-sync-seed">↻ Cập nhật các bước mẫu mới cho bài này</button>` : ""}
            </div>
          </div>
        </div>`;
      const syncBtn = rootEl.querySelector("#sim-sync-seed");
      if (syncBtn && canSyncSeed) {
        syncBtn.addEventListener("click", () => {
          const updated = window.THP.api.update("practices", practice.id, { steps: seedMatch.steps });
          window.THP.ui.toast("✓ Đã đồng bộ các bước mô phỏng mới nhất!", "success");
          mountSimulator(rootEl, updated || { ...practice, steps: seedMatch.steps }, options);
        });
      }
      return;
    }

    const tabNames = Object.keys(ribbon.tabs);

    const state = {
      activeTab: steps[0]?.tab && ribbon.tabs[steps[0].tab] ? steps[0].tab : tabNames[0],
      completedActions: new Set(),
      currentStepIdx: 0,
      mistakes: 0,
      showBeacon: true,
      submitted: false,
      noteText: "",
    };

    function renderCanvas() {
      const done = state.completedActions;
      if (swKey === "Word") {
        const titleSelected = done.has("select-title");
        return `
          <div class="sim-doc-page" style="${done.has("set-margins") ? "border-left: 16px solid #e2e8f0; border-right: 10px solid #e2e8f0;" : ""}">
            ${done.has("insert-header") ? `<div style="display:flex;justify-content:space-between;font-size:0.75rem;color:#64748b;border-bottom:1px dashed #cbd5e1;padding-bottom:4px;margin-bottom:12px;"><span>Báo cáo thực hành CSE122</span><span>Trang 1</span></div>` : ""}
            ${done.has("insert-toc") ? `<div style="background:#f8fafc;border:1px solid #cbd5e1;padding:10px;border-radius:6px;margin-bottom:12px;font-size:0.82rem;"><strong>MỤC LỤC TỰ ĐỘNG</strong><div>1. Báo cáo thực hành Tin học đại cương ..................... 1</div><div>2. Kế hoạch luyện tập phần mềm ............................. 1</div></div>` : ""}
            <div style="margin-bottom:10px;padding:4px 6px;border-radius:4px;${titleSelected ? "background:#dbeafe;outline:1px dashed #2563eb;" : ""} ${done.has("bold") ? "font-weight:800;" : "font-weight:400;"} ${done.has("center") ? "text-align:center;" : "text-align:left;"} ${done.has("heading1") ? "font-size:1.35rem;color:#1d4ed8;border-bottom:2px solid #bfdbfe;padding-bottom:4px;" : "font-size:1.05rem;"}">
              BÁO CÁO THỰC HÀNH TIN HỌC ĐẠI CƯƠNG (CSE122)
            </div>
            <p style="color:#334155;font-size:0.88rem;line-height:1.65; ${done.has("justify") ? "text-align:justify;" : "text-align:left;"}">
              Tin học đại cương trang bị cho sinh viên kỹ năng soạn thảo văn bản chuẩn hành chính, xử lý bảng tính bằng công thức, thiết kế bài thuyết trình trực quan và bảo vệ an toàn thông tin cá nhân trong môi trường số.
            </p>
            ${
              done.has("insert-table")
                ? `<table class="sim-excel-grid" style="margin-top:10px;">
                    <thead><tr><th>Tuần</th><th>Nội dung phần mềm</th><th>Trạng thái</th></tr></thead>
                    <tbody>
                      <tr><td>Tuần 1</td><td>Định dạng Word &amp; Style Heading</td><td>Hoàn thành</td></tr>
                      <tr><td>Tuần 2</td><td>Hàm SUM, IF, VLOOKUP trong Excel</td><td>Đang học</td></tr>
                    </tbody>
                  </table>`
                : `<div style="margin-top:12px;padding:10px;border:1px dashed #cbd5e1;color:#94a3b8;font-size:0.8rem;text-align:center;">(Vùng trống — Chèn bảng biểu hoặc mục lục tại đây)</div>`
            }
          </div>`;
      }
      if (swKey === "Excel") {
        const hasValues = done.has("enter-values");
        const hasSum = done.has("autosum");
        const hasIf = done.has("if-formula");
        const hasVlookup = done.has("vlookup");
        const fmt = done.has("format-number");
        const sorted = done.has("sort-desc");

        if (practice.id === "pr02" || steps.some((s) => s.action === "enter-values")) {
          const formulaText = hasSum ? "=SUM(A1:A2)" : hasValues ? "A1=2, A2=3 (Chọn tab Formulas → AutoSum)" : "(Bắt đầu bằng bước nhập 2 và 3 vào ô A1, A2)";
          return `
            <div class="sim-excel-bar">
              <strong style="color:#217346;">ƒx</strong>
              <input type="text" readonly value="${esc(formulaText)}" aria-label="Thanh công thức Excel mô phỏng" />
            </div>
            <table class="sim-excel-grid">
              <thead><tr><th>#</th><th>A (Dữ liệu thực hành)</th><th>B (Ghi chú)</th></tr></thead>
              <tbody>
                <tr><td style="text-align:center;background:#f1f5f9;">1</td><td class="${hasValues ? "cell-selected" : ""}">${hasValues ? "2" : "—"}</td><td>Giá trị thứ nhất</td></tr>
                <tr><td style="text-align:center;background:#f1f5f9;">2</td><td class="${hasValues ? "cell-selected" : ""}">${hasValues ? "3" : "—"}</td><td>Giá trị thứ hai</td></tr>
                <tr><td style="text-align:center;background:#f1f5f9;">3</td><td class="${hasSum ? "cell-selected" : ""}">${hasSum ? "5" : "—"}</td><td>${hasSum ? "Kết quả =SUM(A1:A2)" : "Ô chứa tổng A3"}</td></tr>
              </tbody>
            </table>`;
        }

        const rows = [
          { name: "Nguyễn Minh An", w: 8.5, e: 8.0, p: 9.0, sum: 25.5, rank: "Đạt", bonus: "1,500,000" },
          { name: "Trần Thu Hà", w: 9.5, e: 9.0, p: 9.5, sum: 28.0, rank: "Đạt", bonus: "2,000,000" },
          { name: "Lê Quang Huy", w: 6.0, e: 5.5, p: 6.5, sum: 18.0, rank: "Đạt", bonus: "500,000" },
        ];
        if (sorted) rows.sort((a, b) => b.sum - a.sum);
        const formulaText = hasVlookup
          ? '=VLOOKUP(F2,$H$2:$I$4,2,0)'
          : hasIf
          ? '=IF(E2>=15,"Đạt","Chưa đạt")'
          : hasSum
          ? "=SUM(B2:D2)"
          : "(Chọn tab Formulas để chèn công thức tự động)";

        return `
          <div class="sim-excel-bar">
            <strong style="color:#217346;">ƒx</strong>
            <input type="text" readonly value="${esc(formulaText)}" aria-label="Thanh công thức Excel mô phỏng" />
          </div>
          <div style="overflow-x:auto;">
            <table class="sim-excel-grid">
              <thead>
                <tr>
                  <th>#</th>
                  <th>A · Sinh viên ${done.has("filter") ? "🔽" : ""}</th>
                  <th>B · Word ${done.has("filter") ? "🔽" : ""}</th>
                  <th>C · Excel ${done.has("filter") ? "🔽" : ""}</th>
                  <th>D · PPT ${done.has("filter") ? "🔽" : ""}</th>
                  <th>E · Tổng điểm</th>
                  <th>F · Xếp loại</th>
                  ${hasVlookup ? "<th>G · Học bổng (VND)</th>" : ""}
                </tr>
              </thead>
              <tbody>
                ${rows
                  .map(
                    (r, idx) => `<tr>
                      <td style="text-align:center;background:#f1f5f9;">${idx + 2}</td>
                      <td>${r.name}</td>
                      <td>${fmt ? r.w.toFixed(1) : r.w}</td>
                      <td>${fmt ? r.e.toFixed(1) : r.e}</td>
                      <td>${fmt ? r.p.toFixed(1) : r.p}</td>
                      <td class="${hasSum ? "cell-selected" : ""}">${hasSum ? (fmt ? r.sum.toFixed(1) : r.sum) : "—"}</td>
                      <td class="${hasIf ? "cell-selected" : ""}">${hasIf ? r.rank : "—"}</td>
                      ${hasVlookup ? `<td class="cell-selected">${r.bonus}</td>` : ""}
                    </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
          ${
            done.has("insert-chart")
              ? `<div style="margin-top:12px;background:#fff;color:#111827;padding:12px;border:1px solid #cbd5e1;border-radius:6px;">
                  <div style="font-weight:700;font-size:0.82rem;margin-bottom:8px;">📊 Biểu đồ tổng điểm thực hành lớp CSE122</div>
                  <div style="display:flex;align-items:flex-end;gap:16px;height:90px;padding-top:10px;">
                    ${rows
                      .map(
                        (r) => `<div style="flex:1;text-align:center;">
                          <div style="background:#217346;height:${Math.round((r.sum / 30) * 65)}px;border-radius:4px 4px 0 0;color:#fff;font-size:0.72rem;display:grid;place-items:center;">${r.sum}</div>
                          <div style="font-size:0.72rem;margin-top:4px;">${r.name.split(" ").slice(-1)[0]}</div>
                        </div>`
                      )
                      .join("")}
                  </div>
                </div>`
              : ""
          }`;
      }
      if (swKey === "PowerPoint") {
        const selectedSlide = done.has("select-slide");
        const addedSlide = done.has("new-slide");
        return `
          <div style="display:grid;grid-template-columns:120px minmax(0,1fr);gap:12px;">
            <div style="display:flex;flex-direction:column;gap:8px;">
              <div style="background:#fff;color:#0f172a;padding:8px;border-radius:6px;border:2px solid ${selectedSlide ? "#2563eb" : "#cbd5e1"};font-size:0.74rem;font-weight:700;">
                Slide 1<div style="font-weight:400;color:#64748b;margin-top:2px;">Trang bìa CSE122</div>
              </div>
              ${
                addedSlide
                  ? `<div style="background:#eff6ff;color:#1d4ed8;padding:8px;border-radius:6px;border:2px solid #16a34a;font-size:0.74rem;font-weight:700;">
                      Slide 2 (Mới)<div style="font-weight:400;color:#15803d;margin-top:2px;">Đã thêm bằng Ctrl+M</div>
                    </div>`
                  : ""
              }
            </div>
            <div class="sim-ppt-slide ${done.has("apply-theme") ? "theme-modern" : ""} ${done.has("apply-fade") ? "anim-fade" : ""}">
              <div style="font-size:0.78rem;text-transform:uppercase;letter-spacing:0.08em;opacity:0.85;">Tin học đại cương · CSE122 ${addedSlide ? "· Slide 2/2" : "· Slide 1/1"}</div>
              <h2 style="color:inherit;margin:0.35rem 0;">${addedSlide ? "Trang chiếu mới đã được tạo!" : "Mô phỏng Kỹ năng Thuyết trình Học thuật"}</h2>
              ${
                done.has("insert-smartart")
                  ? `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:12px;">
                      <div style="background:rgba(255,255,255,0.2);padding:10px;border-radius:8px;border:1px solid rgba(255,255,255,0.35);font-size:0.8rem;"><strong>1. Cấu trúc</strong><br/>Quy tắc 6x6 gọn gàng</div>
                      <div style="background:rgba(255,255,255,0.2);padding:10px;border-radius:8px;border:1px solid rgba(255,255,255,0.35);font-size:0.8rem;"><strong>2. Trực quan</strong><br/>SmartArt &amp; Biểu đồ</div>
                      <div style="background:rgba(255,255,255,0.2);padding:10px;border-radius:8px;border:1px solid rgba(255,255,255,0.35);font-size:0.8rem;"><strong>3. Chuyển tiếp</strong><br/>Hiệu ứng Fade mượt</div>
                    </div>`
                  : `<p style="color:inherit;opacity:0.9;margin-top:6px;">Nhấn các nút trên thanh Ribbon để thêm trang chiếu, áp dụng Theme, chèn SmartArt hoặc bật hiệu ứng chuyển trang.</p>`
              }
              ${done.has("preview-show") ? `<div style="margin-top:12px;font-size:0.8rem;font-weight:700;background:rgba(16,185,129,0.25);padding:6px 10px;border-radius:6px;display:inline-block;">▶ Đang ở chế độ Trình chiếu thử (Slide Show F5) — Hoàn tất!</div>` : ""}
            </div>
          </div>`;
      }
      if (swKey === "File Explorer") {
        const opened = done.has("open-folder");
        const sorted = done.has("sort-name");
        const files = [
          { name: "ThuyetTrinh_Nhom.pptx", size: "1.8 MB", type: "PowerPoint" },
          { name: "BaoCao_Tuan1.docx", size: "420 KB", type: "Word" },
          { name: "BangDiem_CSE122.xlsx", size: "95 KB", type: "Excel" },
        ];
        if (sorted) files.sort((a, b) => a.name.localeCompare(b.name));
        return `
          <div class="sim-doc-page" style="padding:1rem;">
            <div style="display:flex;justify-content:space-between;align-items:center;padding:0.45rem 0.7rem;background:#f1f5f9;border:1px solid #cbd5e1;border-radius:6px;margin-bottom:0.75rem;font-size:0.82rem;">
              <span class="mono">${opened ? "This PC > Documents > BaiTap_CSE122" : "This PC > Documents"}</span>
              <span>${sorted ? "✓ Đã sắp xếp: Name (A→Z)" : "Chưa sắp xếp"}</span>
            </div>
            ${
              opened
                ? `<table class="sim-excel-grid">
                    <thead><tr><th>Tên tệp ${sorted ? "▲" : ""}</th><th>Loại</th><th>Kích thước</th></tr></thead>
                    <tbody>
                      ${files.map((f) => `<tr><td class="${sorted ? "cell-selected" : ""}">📄 ${esc(f.name)}</td><td>${esc(f.type)}</td><td>${esc(f.size)}</td></tr>`).join("")}
                    </tbody>
                  </table>`
                : `<div style="padding:1.5rem;border:1px dashed #94a3b8;border-radius:8px;text-align:center;color:#475569;">
                    <div style="font-size:2rem;margin-bottom:0.35rem;">📁</div>
                    <strong>Thư mục BaiTap_CSE122</strong>
                    <div style="font-size:0.82rem;margin-top:4px;">Nhấn nút <strong>Mở thư mục bài tập</strong> trên thanh công cụ để xem danh sách tệp.</div>
                  </div>`
            }
          </div>`;
      }
      if (swKey === "Chrome") {
        const entered = done.has("enter-url");
        const extracted = done.has("extract-domain");
        return `
          <div class="sim-doc-page" style="padding:1rem;">
            <div class="sim-excel-bar" style="margin-bottom:0.9rem;">
              <span>${entered ? "🔒" : "🌐"}</span>
              <input type="text" readonly value="${entered ? "https://example.org" : "about:blank"}" aria-label="Thanh địa chỉ trình duyệt mô phỏng" />
            </div>
            <div style="padding:1rem;background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;">
              ${
                entered
                  ? `<div style="font-size:0.9rem;">
                      <div style="margin-bottom:0.5rem;">Phân tích URL: <code style="padding:2px 6px;background:#e2e8f0;border-radius:4px;">https://</code><code style="padding:2px 6px;border-radius:4px;${extracted ? "background:#dcfce7;color:#166534;font-weight:700;" : "background:#f1f5f9;"}">example.org</code></div>
                      ${
                        extracted
                          ? `<div class="alert alert-success" style="margin-top:0.5rem;"><span>✓</span><div><strong>Tên miền xác định được:</strong> <code>example.org</code> (Giao thức bảo mật: <code>HTTPS</code>).</div></div>`
                          : `<div style="font-size:0.84rem;color:#64748b;">Chuyển sang tab <strong>Tools</strong> và nhấn <strong>Xác định tên miền</strong> để hoàn thành bài.</div>`
                      }
                    </div>`
                  : `<div style="text-align:center;color:#64748b;padding:1rem;">Nhấn <strong>Nhập https://example.org</strong> trên tab Address để mở trang và phân tích tên miền.</div>`
              }
            </div>
          </div>`;
      }
      // Scratch
      const hasRepeat = done.has("add-repeat");
      const hasMove = done.has("add-move");
      const totalStepsMoved = hasRepeat && hasMove ? 30 : 0;
      return `
        <div class="sim-doc-page" style="padding:1rem;">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
            <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:0.85rem;">
              <div style="font-weight:700;font-size:0.82rem;margin-bottom:0.5rem;">🧩 Vùng ghép khối lệnh</div>
              ${
                hasRepeat
                  ? `<div style="background:#f59e0b;color:#fff;padding:0.55rem 0.75rem;border-radius:8px;font-weight:700;font-size:0.84rem;">
                      🔁 Lặp lại 3 lần (repeat 3)
                      <div style="margin-top:0.45rem;margin-left:0.8rem;padding:0.45rem 0.65rem;border-radius:6px;${hasMove ? "background:#2563eb;color:#fff;" : "background:rgba(255,255,255,0.25);border:1px dashed #fff;"}">
                        ${hasMove ? "🐾 Di chuyển 10 bước" : "(Chờ đặt khối Di chuyển 10 bước)"}
                      </div>
                    </div>`
                  : `<div style="padding:1rem;border:1px dashed #94a3b8;border-radius:6px;color:#64748b;font-size:0.82rem;text-align:center;">Vùng lập trình đang trống. Kéo khối <strong>Lặp lại 3 lần</strong> từ tab Control.</div>`
              }
            </div>
            <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;padding:0.85rem;display:flex;flex-direction:column;justify-content:space-between;">
              <div style="font-weight:700;font-size:0.82rem;">🎭 Sân khấu (Stage)</div>
              <div style="padding:1rem 0.5rem;">
                <div style="display:inline-block;font-size:1.8rem;transition:transform 0.35s ease;transform:translateX(${totalStepsMoved * 2}px);">🐱</div>
              </div>
              <div style="font-size:0.82rem;font-weight:600;color:${totalStepsMoved === 30 ? "#15803d" : "#475569"};">
                Quãng đường nhân vật: <strong>${totalStepsMoved} bước</strong> ${totalStepsMoved === 30 ? "(3 × 10 = 30 ✓)" : ""}
              </div>
            </div>
          </div>
        </div>`;
    }

    function render() {
      const prevNoteEl = rootEl.querySelector("#sim-note");
      if (prevNoteEl) state.noteText = prevNoteEl.value;

      const currentStep = steps[state.currentStepIdx];
      const allDone = state.currentStepIdx >= steps.length;
      const pct = steps.length ? Math.round((Math.min(state.currentStepIdx, steps.length) / steps.length) * 100) : 0;

      rootEl.innerHTML = `
        <div class="grid grid-main-side">
          <div>
            <div class="sim-window">
              <div class="sim-titlebar ${ribbon.titlebarClass}">
                <span>${ribbon.appTitle}</span>
                <div class="sim-window-dots"><span></span><span></span><span></span></div>
              </div>
              <div class="sim-ribbon-tabs" role="tablist">
                ${tabNames
                  .map((t) => {
                    const needTab = !allDone && state.showBeacon && currentStep.tab === t && state.activeTab !== t;
                    return `<button class="sim-tab ${state.activeTab === t ? "active" : ""} ${needTab ? "sim-beacon" : ""}" data-sim-tab="${esc(t)}">${esc(t)}</button>`;
                  })
                  .join("")}
              </div>
              <div class="sim-ribbon-tools">
                ${(ribbon.tabs[state.activeTab] || [])
                  .map((btn) => {
                    const isDone = state.completedActions.has(btn.action);
                    const needBtn = !allDone && state.showBeacon && currentStep.action === btn.action;
                    return `<button class="sim-tool-btn ${isDone ? "is-active" : ""} ${needBtn ? "sim-beacon" : ""}" data-sim-action="${esc(btn.action)}" title="Phím tắt: ${esc(btn.shortcut)}">
                      <span>${btn.label}</span>
                      <kbd style="font-size:0.7rem;padding:1px 5px;">${esc(btn.shortcut)}</kbd>
                    </button>`;
                  })
                  .join("")}
              </div>
              <div class="sim-canvas">
                ${renderCanvas()}
              </div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:0.6rem;justify-content:space-between;align-items:center;margin-top:0.85rem;">
              <div style="display:flex;gap:0.5rem;align-items:center;">
                <button class="btn btn-sm btn-secondary" id="sim-toggle-beacon">${state.showBeacon ? "💡 Đang bật gợi ý vòng sáng" : "💡 Bật gợi ý vòng sáng"}</button>
                <button class="btn btn-sm btn-ghost" id="sim-reset">↻ Làm lại từ đầu</button>
              </div>
              <div class="text-muted" style="font-size:0.84rem;">
                Tiến độ: <strong>${Math.min(state.currentStepIdx, steps.length)}/${steps.length} bước</strong> · Nhấn nhầm: <strong>${state.mistakes}</strong>
              </div>
            </div>
          </div>

          <div class="card" style="display:flex;flex-direction:column;gap:0.9rem;">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.4rem;">
                <h3 style="margin:0;">Các bước thao tác (${pct}%)</h3>
                ${window.THP.ui.softwareBadge(practice.software || swKey)}
              </div>
              <div class="progress"><div class="progress-bar" style="width:${pct}%"></div></div>
            </div>

            <ol class="step-list">
              ${steps
                .map((st, idx) => {
                  const isDone = idx < state.currentStepIdx;
                  const isCur = idx === state.currentStepIdx;
                  return `<li class="step-item ${isDone ? "step-done" : isCur ? "step-current" : ""}">
                    <span class="step-num">${isDone ? "✓" : idx + 1}</span>
                    <div style="font-size:0.86rem;">
                      <div><strong>Tab ${esc(st.tab || tabNames[0])}</strong></div>
                      <div>${esc(st.text)}</div>
                    </div>
                  </li>`;
                })
                .join("")}
            </ol>

            <div class="alert ${allDone ? "alert-success" : "alert-info"}" style="font-size:0.84rem;">
              <span>${allDone ? "🎉" : "🎯"}</span>
              <div>
                <strong>${allDone ? "Đã hoàn thành tất cả bước thao tác!" : "Kết quả mong đợi:"}</strong><br/>
                ${esc(practice.expectedResult || "")}
              </div>
            </div>

            ${
              options.previewOnly
                ? `<a href="login.html" class="btn btn-primary" style="width:100%;">Đăng nhập Sinh viên để lưu &amp; nộp bài →</a>`
                : `<div>
                    <div class="form-group" style="margin-bottom:0.65rem;">
                      <label class="form-label" for="sim-note">Ghi chú gửi giảng viên</label>
                      <textarea id="sim-note" class="form-textarea" rows="2" placeholder="Mô tả ngắn quá trình làm bài của bạn...">${esc(state.noteText)}</textarea>
                    </div>
                    <button class="btn btn-success" id="sim-submit" style="width:100%;" ${!allDone || state.submitted ? "disabled" : ""}>
                      ${state.submitted ? "✓ Đã nộp bài thành công" : allDone ? "📤 Nộp bài thực hành cho giảng viên" : "Hoàn thành đủ bước để nộp bài"}
                    </button>
                  </div>`
            }
          </div>
        </div>
      `;

      rootEl.querySelectorAll("[data-sim-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.activeTab = btn.dataset.simTab;
          render();
        });
      });

      rootEl.querySelectorAll("[data-sim-action]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const action = btn.dataset.simAction;
          if (allDone) return;
          if (currentStep.action === action) {
            state.completedActions.add(action);
            state.currentStepIdx += 1;
            window.THP.ui.toast(`✓ Chính xác! Đã xong bước ${state.currentStepIdx}/${steps.length}.`, "success");
            if (state.currentStepIdx < steps.length) {
              const nextStep = steps[state.currentStepIdx];
              if (nextStep.tab && nextStep.tab !== state.activeTab) {
                window.THP.ui.toast(`Gợi ý: Chuyển sang tab "${nextStep.tab}" cho bước tiếp theo.`, "info");
              }
            }
          } else {
            state.mistakes += 1;
            window.THP.ui.toast(`Chưa đúng nút của bước ${state.currentStepIdx + 1}! Hãy xem tab "${currentStep.tab}".`, "warning");
          }
          render();
        });
      });

      const toggleBtn = rootEl.querySelector("#sim-toggle-beacon");
      if (toggleBtn) {
        toggleBtn.addEventListener("click", () => {
          state.showBeacon = !state.showBeacon;
          render();
        });
      }

      const resetBtn = rootEl.querySelector("#sim-reset");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          state.activeTab = steps[0]?.tab && ribbon.tabs[steps[0].tab] ? steps[0].tab : tabNames[0];
          state.completedActions.clear();
          state.currentStepIdx = 0;
          state.mistakes = 0;
          state.submitted = false;
          render();
        });
      }

      const submitBtn = rootEl.querySelector("#sim-submit");
      if (submitBtn) {
        submitBtn.addEventListener("click", () => {
          const user = window.THP.auth.getCurrentUser();
          const noteEl = rootEl.querySelector("#sim-note");
          const typedNote = noteEl ? noteEl.value.trim() : state.noteText.trim();
          const finalNote = typedNote || `Hoàn thành ${steps.length}/${steps.length} bước mô phỏng (${state.mistakes} lần bấm nhầm).`;
          window.THP.api.create("submissions", {
            practiceId: practice.id,
            practiceTitle: practice.title,
            software: practice.software || swKey,
            studentId: user.id,
            studentName: user.name,
            completedSteps: steps.length,
            totalSteps: steps.length,
            score: null,
            status: "pending",
            reviewerId: null,
            answer: finalNote,
            note: finalNote,
            feedback: "",
            teacherFeedback: "",
          });
          window.THP.api.logAction("SUBMIT_PRACTICE", practice.id, `Nộp bài thực hành ${practice.title}`);
          state.submitted = true;
          state.noteText = typedNote;
          window.THP.ui.toast("🎉 Đã nộp bài thành công! Chuyển sang 'Kết quả nộp bài' để theo dõi.", "success");
          render();
        });
      }
    }

    render();
  }

  window.THP.modules.mountSimulator = mountSimulator;
  window.THP.modules.SIMULATOR_RIBBONS = RIBBONS;
})();
