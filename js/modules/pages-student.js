/**
 * Controllers for Student Pages (Sinh viên)
 */
(function () {
  window.THP = window.THP || {};
  window.THP.pages = window.THP.pages || {};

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

  function canonicalSoftware(sw) {
    const raw = String(sw || "").trim();
    if (!raw) return "";
    return SOFTWARE_ALIASES[raw.toLowerCase()] || raw;
  }

  function safeList(name) {
    try {
      return window.THP.api.list(name) || [];
    } catch {
      return [];
    }
  }

  function isChapterVisible(ch) {
    return ch && ch.status !== "archived";
  }

  function isLessonVisible(l) {
    return l && (!l.status || l.status === "published" || l.status === "active");
  }

  function isPracticeVisible(p) {
    return p && (!p.status || p.status === "active" || p.status === "published");
  }

  function inferSoftware(item, chapters, practices) {
    if (item && item.software) return canonicalSoftware(item.software);
    const chId = item?.chapterId || item?.id;
    const ch = (chapters || []).find((c) => String(c.id) === String(chId));
    if (ch?.software) return canonicalSoftware(ch.software);
    const pr = (practices || []).find((p) => String(p.chapterId) === String(chId) && p.software);
    if (pr) return canonicalSoftware(pr.software);
    const raw = `${chId || ""} ${ch?.title || ""} ${item?.title || ""}`.toLowerCase();
    if (raw.includes("word") || raw.includes("ch01")) return "Word";
    if (raw.includes("excel") || raw.includes("ch02")) return "Excel";
    if (raw.includes("powerpoint") || raw.includes("ppt") || raw.includes("ch03")) return "PowerPoint";
    if (raw.includes("hệ điều hành") || raw.includes("windows") || raw.includes("file explorer") || raw.includes("ch04")) return "File Explorer";
    if (raw.includes("mạng") || raw.includes("an toàn") || raw.includes("chrome") || raw.includes("ch05")) return "Chrome";
    if (raw.includes("thuật toán") || raw.includes("scratch") || raw.includes("ch06")) return "Scratch";
    return "Word";
  }

  function groupQuizAttempts(rows) {
    const groups = new Map();
    for (const row of rows) {
      const key = row.attemptId || row.id;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(row);
    }
    return Array.from(groups.values()).map((items) => {
      const first = items[0];
      const hasTotal = first.totalScore !== null && first.totalScore !== undefined && Number.isFinite(Number(first.totalScore));
      const score = hasTotal
        ? Number(first.totalScore)
        : Number((items.reduce((sum, r) => sum + (Number(r.score) || 0), 0) / items.length).toFixed(1));
      return { attemptId: first.attemptId || first.id, score, items };
    });
  }

  function computeStudentChapterProgress(chapters, practices, quizzes, mySubmissions, myAttemptRows) {
    const subPracticeIds = new Set(mySubmissions.map((s) => String(s.practiceId)));
    const quizMap = new Map(quizzes.map((q) => [String(q.id), q]));
    const attemptedChapters = new Set(
      myAttemptRows
        .map((a) => String(a.chapterId || quizMap.get(String(a.quizId))?.chapterId || ""))
        .filter(Boolean)
    );

    return chapters.map((ch, idx) => {
      const chPractices = practices.filter((p) => String(p.chapterId) === String(ch.id));
      const didPractice = chPractices.some((p) => subPracticeIds.has(String(p.id)));
      const didQuiz = attemptedChapters.has(String(ch.id));
      const computedProgress = (didPractice ? 50 : 0) + (didQuiz ? 50 : 0);
      const progress = Number.isFinite(Number(ch.progress)) && Number(ch.progress) > 0 ? Number(ch.progress) : computedProgress;
      return {
        ...ch,
        code: ch.code || `Chương ${ch.order || idx + 1}`,
        software: inferSoftware(ch, chapters, practices),
        progress,
      };
    });
  }

  window.THP.pages["student-dashboard"] = function () {
    const currentUser = window.THP.auth?.getCurrentUser?.() || { id: null };
    const chapters = safeList("chapters")
      .filter(isChapterVisible)
      .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
    const lessons = safeList("lessons").filter(isLessonVisible);
    const practices = safeList("practices").filter(isPracticeVisible);
    const quizzes = safeList("quizzes").filter((q) => q.status !== "archived");

    const mySubmissions = safeList("submissions").filter(
      (s) => s.status !== "archived" && currentUser.id != null && String(s.studentId) === String(currentUser.id)
    );
    const myAttemptRows = safeList("quizAttempts").filter(
      (a) => a.status !== "archived" && currentUser.id != null && String(a.studentId) === String(currentUser.id)
    );
    const groupedAttempts = groupQuizAttempts(myAttemptRows);

    const enrichedChapters = computeStudentChapterProgress(chapters, practices, quizzes, mySubmissions, myAttemptRows);
    const avgProgress = enrichedChapters.length
      ? Math.round(enrichedChapters.reduce((sum, c) => sum + (Number(c.progress) || 0), 0) / enrichedChapters.length)
      : 0;
    const avgQuizDisplay = groupedAttempts.length
      ? `${(groupedAttempts.reduce((sum, g) => sum + g.score, 0) / groupedAttempts.length).toFixed(1)}/10`
      : "Chưa có";

    const kpiEl = document.getElementById("student-kpis");
    if (kpiEl) {
      kpiEl.innerHTML = `
        <div class="card"><div class="text-muted" style="font-size:0.82rem;">Tiến độ chương trình</div><div style="font-size:1.65rem;font-weight:800;color:var(--primary-600);margin-top:4px;">${avgProgress}%</div><div class="text-muted" style="font-size:0.78rem;">${enrichedChapters.length} chương học CSE122</div></div>
        <div class="card"><div class="text-muted" style="font-size:0.82rem;">Bài giảng đã xuất bản</div><div style="font-size:1.65rem;font-weight:800;margin-top:4px;">${lessons.length}</div><div class="text-muted" style="font-size:0.78rem;">Kèm hoạt ảnh phím tắt</div></div>
        <div class="card"><div class="text-muted" style="font-size:0.82rem;">Bài thực hành đã nộp</div><div style="font-size:1.65rem;font-weight:800;color:#16a34a;margin-top:4px;">${mySubmissions.length}</div><div class="text-muted" style="font-size:0.78rem;">Bài của riêng bạn</div></div>
        <div class="card"><div class="text-muted" style="font-size:0.82rem;">Điểm trắc nghiệm TB</div><div style="font-size:1.65rem;font-weight:800;margin-top:4px;">${avgQuizDisplay}</div><div class="text-muted" style="font-size:0.78rem;">${groupedAttempts.length} lượt làm bài</div></div>
      `;
    }

    const mmRoot = document.getElementById("student-mindmap-root");
    if (mmRoot && window.THP.modules?.mountMindmap) {
      window.THP.modules.mountMindmap(mmRoot, { chapters: enrichedChapters });
    }

    const aiWeakEl = document.getElementById("student-ai-weakness");
    if (aiWeakEl) {
      aiWeakEl.innerHTML = window.THP.ai?.analyzeWeakness
        ? window.THP.ai.analyzeWeakness(enrichedChapters, mySubmissions)
        : `<div><span class="ai-badge">&#10024; AI Coach</span><p style="margin-top:0.5rem;">Hãy xem hoạt ảnh menu và luyện mô phỏng Ribbon để củng cố kỹ năng.</p></div>`;
    }
  };

  function defaultSpotlightSteps(sw) {
    const key = canonicalSoftware(sw);
    if (key === "Excel") {
      return [
        { menu: "Tab Formulas → AutoSum", keys: ["Alt", "="], desc: "Tự động chèn hàm =SUM() tính tổng dải ô đang chọn." },
        { menu: "Tab Data → Filter", keys: ["Ctrl", "Shift", "L"], desc: "Bật bộ lọc nhanh trên dòng tiêu đề bảng tính." },
        { menu: "Tab Insert → Chart", keys: ["Alt", "F1"], desc: "Tạo nhanh biểu đồ cột trực quan từ vùng dữ liệu." },
      ];
    }
    if (key === "PowerPoint") {
      return [
        { menu: "Tab Home → New Slide", keys: ["Ctrl", "M"], desc: "Thêm nhanh một trang trình chiếu mới theo bố cục hiện tại." },
        { menu: "Tab Slide Show → From Beginning", keys: ["F5"], desc: "Bắt đầu trình chiếu toàn màn hình từ slide đầu tiên." },
      ];
    }
    if (key === "File Explorer") {
      return [
        { menu: "Mở File Explorer", keys: ["Win", "E"], desc: "Mở nhanh cửa sổ quản lý thư mục và tệp trên Windows." },
        { menu: "Tab View → Sort → Name", keys: ["Alt", "V"], desc: "Sắp xếp danh sách tệp trong thư mục theo thứ tự tên A–Z." },
      ];
    }
    if (key === "Chrome") {
      return [
        { menu: "Thanh địa chỉ trình duyệt", keys: ["Ctrl", "L"], desc: "Di chuyển nhanh con trỏ lên thanh địa chỉ để nhập hoặc kiểm tra URL." },
        { menu: "Kiểm tra tên miền & HTTPS", keys: ["Alt", "D"], desc: "Phân biệt giao thức (https://) với phần tên miền chính (example.org)." },
      ];
    }
    if (key === "Scratch") {
      return [
        { menu: "Nhóm Control → Lặp lại (Repeat)", keys: ["Drag"], desc: "Kéo khối vòng lặp để thực hiện lặp lại nhiều lần một nhóm lệnh." },
        { menu: "Nhóm Motion → Di chuyển 10 bước", keys: ["Space"], desc: "Đặt khối chuyển động bên trong vòng lặp rồi chạy thử trên sân khấu." },
      ];
    }
    return [
      { menu: "Tab Home → Bold & Center", keys: ["Ctrl", "B"], desc: "Định dạng chữ in đậm cho tiêu đề văn bản chuẩn hành chính." },
      { menu: "Tab Home → Justify", keys: ["Ctrl", "J"], desc: "Căn đều hai lề đoạn văn bản báo cáo." },
      { menu: "Tab References → Table of Contents", keys: ["Alt", "S", "T"], desc: "Chèn mục lục tự động từ các Heading." },
    ];
  }

  window.THP.pages["student-lesson-view"] = function () {
    const esc = window.THP.ui.escapeHtml;
    const chapters = safeList("chapters").filter(isChapterVisible);
    const practices = safeList("practices").filter(isPracticeVisible);
    const lessons = safeList("lessons").filter(isLessonVisible);
    const listEl = document.getElementById("lesson-sidebar-list");
    const detailEl = document.getElementById("lesson-detail-root");
    if (!listEl || !detailEl) return;

    if (!lessons.length) {
      detailEl.innerHTML = window.THP.ui.renderStatePlaceholder("empty");
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const qChapter = params.get("chapter") || params.get("chapterId");
    const qId = params.get("id");
    let current =
      lessons.find((l) => String(l.id) === String(qId)) ||
      lessons.find((l) => String(l.chapterId) === String(qChapter)) ||
      lessons[0];

    function renderLesson() {
      listEl.innerHTML = lessons
        .map((l) => {
          const sw = inferSoftware(l, chapters, practices);
          return `
          <button class="card mb-1" data-lesson-id="${esc(l.id)}" style="width:100%;text-align:left;cursor:pointer;border-color:${l.id === current.id ? "var(--primary-500)" : "var(--border-color)"};background:${l.id === current.id ? "var(--bg-subtle)" : "var(--bg-surface)"};">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
              ${window.THP.ui.softwareBadge(sw)}
              <span class="text-muted" style="font-size:0.75rem;">${esc(l.duration || "15 phút")}</span>
            </div>
            <div style="font-weight:700;font-size:0.88rem;">${esc(l.title)}</div>
          </button>`;
        })
        .join("");

      listEl.querySelectorAll("[data-lesson-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          current = lessons.find((x) => String(x.id) === btn.dataset.lessonId) || current;
          renderLesson();
        });
      });

      const currentSw = inferSoftware(current, chapters, practices);
      const matchedPractice =
        practices.find((p) => String(p.lessonId) === String(current.id)) ||
        practices.find((p) => String(p.chapterId) === String(current.chapterId));
      const practiceHref = matchedPractice
        ? `student-practice-do.html?id=${encodeURIComponent(matchedPractice.id)}`
        : `student-practice-do.html?chapter=${encodeURIComponent(current.chapterId || "")}`;

      const steps =
        Array.isArray(current.spotlightSteps) && current.spotlightSteps.length
          ? current.spotlightSteps
          : defaultSpotlightSteps(currentSw);

      detailEl.innerHTML = `
        <div class="card mb-2">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.5rem;">
            ${window.THP.ui.softwareBadge(currentSw)}
            <span class="text-muted" style="font-size:0.82rem;">Thời lượng: ${esc(current.duration || "15 phút")}</span>
          </div>
          <h2 style="margin-bottom:0.5rem;">${esc(current.title)}</h2>
          <p style="line-height:1.65;">${esc(current.content || current.summary || "Nội dung lý thuyết trọng tâm kèm hướng dẫn thao tác Ribbon và phím tắt nhanh.")}</p>
          <div style="margin-top:0.85rem;display:flex;gap:0.5rem;flex-wrap:wrap;">
            <a href="${practiceHref}" class="btn btn-sm btn-primary">&#128421;&#65039; Chuyển sang Thực hành mô phỏng</a>
            <a href="student-quiz.html" class="btn btn-sm btn-outline">&#9889; Làm trắc nghiệm củng cố</a>
          </div>
        </div>
        <div id="lesson-spotlight-player"></div>
      `;

      const spEl = document.getElementById("lesson-spotlight-player");
      if (spEl && window.THP.modules?.mountSpotlight) {
        window.THP.modules.mountSpotlight(spEl, steps);
      }
    }

    renderLesson();
  };

  window.THP.pages["student-practice-do"] = function () {
    const esc = window.THP.ui.escapeHtml;
    const practices = safeList("practices").filter(isPracticeVisible);
    const selector = document.getElementById("practice-selector");
    const simRoot = document.getElementById("practice-simulator-root");
    const summaryOut = document.getElementById("ai-summary-output");
    const advisorOut = document.getElementById("ai-advisor-output");
    if (!selector || !simRoot) return;

    if (!practices.length) {
      simRoot.innerHTML = window.THP.ui.renderStatePlaceholder("empty");
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const qId = params.get("id");
    const qChapter = params.get("chapter") || params.get("chapterId");
    const qSw = canonicalSoftware(params.get("sw"));

    let current =
      practices.find((p) => qId && String(p.id) === String(qId)) ||
      practices.find((p) => qChapter && String(p.chapterId) === String(qChapter)) ||
      practices.find((p) => qSw && canonicalSoftware(p.software) === qSw) ||
      practices[0];

    selector.innerHTML = practices
      .map(
        (p) =>
          `<option value="${esc(p.id)}" ${p.id === current.id ? "selected" : ""}>[${esc(p.software)}] ${esc(p.title)}</option>`
      )
      .join("");

    function mountCurrent() {
      if (summaryOut) summaryOut.innerHTML = "";
      if (window.THP.modules?.mountSimulator) {
        window.THP.modules.mountSimulator(simRoot, current);
      }
    }

    selector.addEventListener("change", () => {
      current = practices.find((p) => String(p.id) === selector.value) || practices[0];
      mountCurrent();
    });

    const btnSum = document.getElementById("btn-ai-summarize");
    if (btnSum && summaryOut && window.THP.ai?.summarizePractice) {
      btnSum.addEventListener("click", () => {
        summaryOut.innerHTML = window.THP.ai.summarizePractice(current);
      });
    }

    const advForm = document.getElementById("ai-advisor-form");
    const advInput = document.getElementById("ai-advisor-input");
    if (advForm && advInput && advisorOut && window.THP.ai?.adviseStep) {
      advForm.addEventListener("submit", (e) => {
        e.preventDefault();
        advisorOut.innerHTML = window.THP.ai.adviseStep(advInput.value, current);
      });
    }

    const btnErr = document.getElementById("btn-ai-sim-err");
    if (btnErr && advisorOut) {
      btnErr.addEventListener("click", () => {
        advisorOut.innerHTML = `
          <div class="alert alert-warning" style="margin-top:0.75rem;">
            <span>&#9888;&#65039;</span>
            <div>
              <strong>AI Step Advisor tạm quá tải (Mô phỏng trạng thái lỗi):</strong> Không thể phản hồi trong 3s.
              <button type="button" class="btn btn-sm btn-primary" style="margin-left:8px;" id="btn-ai-retry-now">&#8635; Thử lại</button>
            </div>
          </div>`;
        const retry = document.getElementById("btn-ai-retry-now");
        if (retry && window.THP.ai?.adviseStep) {
          retry.addEventListener("click", () => {
            advisorOut.innerHTML = window.THP.ai.adviseStep(advInput?.value || "", current);
          });
        }
      });
    }

    mountCurrent();
  };

  window.THP.pages["student-practice-list"] = function () {
    const esc = window.THP.ui.escapeHtml;
    const root = document.getElementById("practice-list-root");
    const searchEl = document.getElementById("pl-search");
    const swEl = document.getElementById("pl-sw");
    const toggleBtn = document.getElementById("pl-toggle-view");
    if (!root) return;

    let tableMode = false;

    const render = () => {
      const chapters = safeList("chapters");
      const chapterMap = new Map(chapters.map((c) => [String(c.id), c]));
      const all = safeList("practices").filter(isPracticeVisible);
      const q = (searchEl?.value || "").trim().toLowerCase();
      const swVal = swEl?.value || "ALL";
      const canonicalFilter = swVal === "ALL" ? "ALL" : canonicalSoftware(swVal);

      const list = all.filter((p) => {
        const sw = canonicalSoftware(p.software);
        const matchSw = canonicalFilter === "ALL" || sw.toLowerCase() === canonicalFilter.toLowerCase();
        const text = `${p.title || ""} ${p.software || ""} ${p.expectedResult || ""}`.toLowerCase();
        const matchQ = !q || text.includes(q);
        return matchSw && matchQ;
      });

      if (!list.length) {
        root.innerHTML = window.THP.ui.renderStatePlaceholder("empty");
        const resetBtn = root.querySelector("[data-state-reset]");
        if (resetBtn) {
          resetBtn.addEventListener("click", () => {
            if (searchEl) searchEl.value = "";
            if (swEl) swEl.value = "ALL";
            render();
          });
        }
        return;
      }

      if (tableMode) {
        root.innerHTML = `
          <div class="table-wrap"><table class="data-table">
            <thead><tr><th>Bài thực hành</th><th>Chương</th><th>Phần mềm</th><th>Số bước</th><th>Mức độ</th><th>Thao tác</th></tr></thead>
            <tbody>${list
              .map((p) => {
                const ch = chapterMap.get(String(p.chapterId));
                return `<tr>
                  <td><strong>${esc(p.title)}</strong><div class="text-muted" style="font-size:0.78rem;">${esc(p.expectedResult || "")}</div></td>
                  <td style="font-size:0.84rem;">${esc(ch ? ch.title : p.chapterId || "—")}</td>
                  <td>${window.THP.ui.softwareBadge(p.software)}</td>
                  <td>${(p.steps || []).length} bước</td>
                  <td>${esc(p.difficulty || "Cơ bản")}</td>
                  <td><a href="student-practice-do.html?id=${encodeURIComponent(p.id)}" class="btn btn-sm btn-primary">🖥️ Làm bài</a></td>
                </tr>`;
              })
              .join("")}</tbody>
          </table></div>`;
      } else {
        root.innerHTML = `
          <div class="grid grid-3">${list
            .map((p) => {
              const ch = chapterMap.get(String(p.chapterId));
              return `<article class="card card-hover" style="display:flex;flex-direction:column;justify-content:space-between;gap:0.75rem;">
                <div>
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;margin-bottom:0.5rem;">
                    ${window.THP.ui.softwareBadge(p.software)}
                    <span class="badge badge-neutral">${(p.steps || []).length} bước · ${esc(p.difficulty || "Cơ bản")}</span>
                  </div>
                  <h3 style="margin-bottom:0.35rem;">${esc(p.title)}</h3>
                  <div class="text-muted" style="font-size:0.8rem;margin-bottom:0.4rem;">${esc(ch ? ch.title : "")}</div>
                  <p style="font-size:0.86rem;margin:0;"><strong>Mục tiêu:</strong> ${esc(p.expectedResult || "Hoàn thành các bước mô phỏng")}</p>
                </div>
                <div style="padding-top:0.5rem;border-top:1px solid var(--border-color);display:flex;gap:0.5rem;">
                  <a href="student-practice-do.html?id=${encodeURIComponent(p.id)}" class="btn btn-sm btn-primary" style="flex:1;">🖥️ Thực hành ngay</a>
                  ${p.lessonId ? `<a href="student-lesson-view.html?id=${encodeURIComponent(p.lessonId)}" class="btn btn-sm btn-secondary">🎬 Bài giảng</a>` : ""}
                </div>
              </article>`;
            })
            .join("")}</div>`;
      }
    };

    toggleBtn?.addEventListener("click", () => {
      tableMode = !tableMode;
      toggleBtn.textContent = tableMode ? "▦ Xem dạng Thẻ" : "☰ Xem dạng Bảng";
      render();
    });
    searchEl?.addEventListener("input", render);
    swEl?.addEventListener("change", render);
    window.THP.ui.attachStateControls("practice-list-root", render);
    render();
  };
})();
