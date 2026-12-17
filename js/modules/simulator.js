/**
 * Cách 1 (Mục 11): Mô phỏng thao tác phần mềm từng bước (Word / Excel / PowerPoint)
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
  };

  function mountSimulator(rootEl, practice, options = {}) {
    if (!rootEl || !practice) return;
    const swKey = RIBBONS[practice.software] ? practice.software : "Word";
    const ribbon = RIBBONS[swKey];
    const tabNames = Object.keys(ribbon.tabs);

    const state = {
      activeTab: tabNames[0],
      completedActions: new Set(),
      currentStepIdx: 0,
      mistakes: 0,
      showBeacon: true,
      submitted: false,
    };

    const steps = practice.steps || [];

    function renderCanvas() {
      const done = state.completedActions;
      if (swKey === "Word") {
        return `
          <div class="sim-doc-page" style="${done.has("set-margins") ? "border-left: 16px solid #e2e8f0; border-right: 10px solid #e2e8f0;" : ""}">
            ${done.has("insert-header") ? `<div style="display:flex;justify-content:space-between;font-size:0.75rem;color:#64748b;border-bottom:1px dashed #cbd5e1;padding-bottom:4px;margin-bottom:12px;"><span>Báo cáo thực hành CSE122</span><span>Trang 1</span></div>` : ""}
            ${done.has("insert-toc") ? `<div style="background:#f8fafc;border:1px solid #cbd5e1;padding:10px;border-radius:6px;margin-bottom:12px;font-size:0.82rem;"><strong>MỤC LỤC TỰ ĐỘNG</strong><div>1. Báo cáo thực hành Tin học đại cương ..................... 1</div><div>2. Kế hoạch luyện tập phần mềm ............................. 1</div></div>` : ""}
            <div style="margin-bottom:10px; ${done.has("bold") ? "font-weight:800;" : "font-weight:400;"} ${done.has("center") ? "text-align:center;" : "text-align:left;"} ${done.has("heading1") ? "font-size:1.35rem;color:#1d4ed8;border-bottom:2px solid #bfdbfe;padding-bottom:4px;" : "font-size:1.05rem;"}">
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
        const hasSum = done.has("autosum");
        const hasIf = done.has("if-formula");
        const hasVlookup = done.has("vlookup");
        const fmt = done.has("format-number");
        const sorted = done.has("sort-desc");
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
            <input type="text" readonly value="${window.THP.ui.escapeHtml(formulaText)}" aria-label="Thanh công thức Excel mô phỏng" />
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
      // PowerPoint
      return `
        <div class="sim-ppt-slide ${done.has("apply-theme") ? "theme-modern" : ""} ${done.has("apply-fade") ? "anim-fade" : ""}">
          <div style="font-size:0.78rem;text-transform:uppercase;letter-spacing:0.08em;opacity:0.85;">Tin học đại cương · CSE122</div>
          <h2 style="color:inherit;margin:0.35rem 0;">Mô phỏng Kỹ năng Thuyết trình Học thuật</h2>
          ${
            done.has("insert-smartart")
              ? `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:12px;">
                  <div style="background:rgba(255,255,255,0.2);padding:10px;border-radius:8px;border:1px solid rgba(255,255,255,0.35);font-size:0.8rem;"><strong>1. Cấu trúc</strong><br/>Quy tắc 6x6 gọn gàng</div>
                  <div style="background:rgba(255,255,255,0.2);padding:10px;border-radius:8px;border:1px solid rgba(255,255,255,0.35);font-size:0.8rem;"><strong>2. Trực quan</strong><br/>SmartArt &amp; Biểu đồ</div>
                  <div style="background:rgba(255,255,255,0.2);padding:10px;border-radius:8px;border:1px solid rgba(255,255,255,0.35);font-size:0.8rem;"><strong>3. Chuyển tiếp</strong><br/>Hiệu ứng Fade mượt</div>
                </div>`
              : `<p style="color:inherit;opacity:0.9;margin-top:6px;">Nhấn các nút trên thanh Ribbon để áp dụng Theme, chèn SmartArt và bật hiệu ứng chuyển trang.</p>`
          }
          ${done.has("preview-show") ? `<div style="margin-top:12px;font-size:0.8rem;font-weight:700;background:rgba(16,185,129,0.25);padding:6px 10px;border-radius:6px;display:inline-block;">▶ Đang ở chế độ Trình chiếu thử (Slide Show F5) — Hoàn tất!</div>` : ""}
        </div>`;
    }

    function render() {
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
                    return `<button class="sim-tab ${state.activeTab === t ? "active" : ""} ${needTab ? "sim-beacon" : ""}" data-sim-tab="${t}">${t}</button>`;
                  })
                  .join("")}
              </div>
              <div class="sim-ribbon-tools">
                ${(ribbon.tabs[state.activeTab] || [])
                  .map((btn) => {
                    const isDone = state.completedActions.has(btn.action);
                    const needBtn = !allDone && state.showBeacon && currentStep.action === btn.action;
                    return `<button class="sim-tool-btn ${isDone ? "is-active" : ""} ${needBtn ? "sim-beacon" : ""}" data-sim-action="${btn.action}" title="Phím tắt: ${btn.shortcut}">
                      <span>${btn.label}</span>
                      <kbd style="font-size:0.7rem;padding:1px 5px;">${btn.shortcut}</kbd>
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
                ${window.THP.ui.softwareBadge(practice.software)}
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
                      <div><strong>Tab ${window.THP.ui.escapeHtml(st.tab)}</strong></div>
                      <div>${window.THP.ui.escapeHtml(st.text)}</div>
                    </div>
                  </li>`;
                })
                .join("")}
            </ol>

            <div class="alert ${allDone ? "alert-success" : "alert-info"}" style="font-size:0.84rem;">
              <span>${allDone ? "🎉" : "🎯"}</span>
              <div>
                <strong>${allDone ? "Đã hoàn thành tất cả bước thao tác!" : "Kết quả mong đợi:"}</strong><br/>
                ${window.THP.ui.escapeHtml(practice.expectedResult)}
              </div>
            </div>

            ${
              options.previewOnly
                ? `<a href="login.html" class="btn btn-primary" style="width:100%;">Đăng nhập Sinh viên để lưu &amp; nộp bài →</a>`
                : `<div>
                    <div class="form-group" style="margin-bottom:0.65rem;">
                      <label class="form-label" for="sim-note">Ghi chú gửi giảng viên</label>
                      <textarea id="sim-note" class="form-textarea" rows="2" placeholder="Mô tả ngắn quá trình làm bài của bạn..."></textarea>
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
              // Auto-hint if next step is on another tab
              const nextStep = steps[state.currentStepIdx];
              if (nextStep.tab !== state.activeTab) {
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
          state.activeTab = tabNames[0];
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
          const note = (noteEl ? noteEl.value.trim() : "") || `Hoàn thành ${steps.length}/${steps.length} bước mô phỏng (${state.mistakes} lần bấm nhầm).`;
          window.THP.api.create("submissions", {
            practiceId: practice.id,
            practiceTitle: practice.title,
            software: practice.software,
            studentId: user.id,
            studentName: user.name,
            completedSteps: steps.length,
            totalSteps: steps.length,
            score: null,
            status: "pending",
            note,
            teacherFeedback: "",
          });
          window.THP.api.logAction("SUBMIT_PRACTICE", practice.id, `Nộp bài thực hành ${practice.title}`);
          state.submitted = true;
          window.THP.ui.toast("🎉 Đã nộp bài thành công! Chuyển sang 'Kết quả nộp bài' để theo dõi.", "success");
          render();
        });
      }
    }

    render();
  }

  window.THP.modules.mountSimulator = mountSimulator;
})();
