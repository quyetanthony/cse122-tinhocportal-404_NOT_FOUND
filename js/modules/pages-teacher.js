/**
 * Controllers for Teacher Pages (Giảng viên — 8 màn hình)
 */
(function () {
  window.THP = window.THP || {};
  window.THP.pages = window.THP.pages || {};

  const {
    escapeHtml,
    softwareBadge,
    statusBadge,
    formatDate,
    toast,
    setFieldError,
    attachStateControls,
    pushNotification,
  } = window.THP.ui;

  const safeList = (name) => {
    try {
      return window.THP.api.list(name) || [];
    } catch {
      return [];
    }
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

  // Đồng bộ 100% với danh mục tab & action trong js/modules/simulator.js
  const SIMULATOR_CATALOG = {
    Word: [
      { tab: "Home", action: "select-title", text: "Chọn dòng tiêu đề văn bản" },
      { tab: "Home", action: "bold", text: "Nhấn In đậm tiêu đề (Ctrl+B)" },
      { tab: "Home", action: "center", text: "Căn giữa tiêu đề (Ctrl+E)" },
      { tab: "Home", action: "justify", text: "Căn đều hai lề đoạn văn (Ctrl+J)" },
      { tab: "Home", action: "heading1", text: "Áp dụng kiểu Heading 1" },
      { tab: "Insert", action: "insert-table", text: "Chèn bảng biểu 3 cột" },
      { tab: "Insert", action: "insert-header", text: "Chèn Header & Footer" },
      { tab: "Layout", action: "set-margins", text: "Căn lề trang A4 chuẩn" },
      { tab: "References", action: "insert-toc", text: "Chèn mục lục tự động (TOC)" },
    ],
    Excel: [
      { tab: "Home", action: "enter-values", text: "Nhập giá trị số vào ô A1, A2" },
      { tab: "Formulas", action: "autosum", text: "Tính tổng bằng AutoSum (=SUM)" },
      { tab: "Home", action: "format-number", text: "Định dạng kiểu số thập phân" },
      { tab: "Home", action: "bold", text: "In đậm dòng tiêu đề bảng tính" },
      { tab: "Insert", action: "insert-chart", text: "Chèn biểu đồ cột (Chart)" },
      { tab: "Formulas", action: "if-formula", text: "Lập công thức hàm IF xếp loại" },
      { tab: "Formulas", action: "vlookup", text: "Dò tìm dữ liệu bằng hàm VLOOKUP" },
      { tab: "Data", action: "filter", text: "Bật bộ lọc dữ liệu (Filter)" },
      { tab: "Data", action: "sort-desc", text: "Sắp xếp giảm dần Z→A" },
    ],
    PowerPoint: [
      { tab: "Home", action: "select-slide", text: "Chọn một trang chiếu ở khung bên trái" },
      { tab: "Home", action: "new-slide", text: "Thêm trang chiếu mới (Ctrl+M)" },
      { tab: "Insert", action: "insert-smartart", text: "Chèn sơ đồ SmartArt" },
      { tab: "Design", action: "apply-theme", text: "Áp dụng chủ đề Modern Blue Theme" },
      { tab: "Transitions", action: "apply-fade", text: "Áp dụng hiệu ứng chuyển trang Fade" },
      { tab: "SlideShow", action: "preview-show", text: "Trình chiếu toàn màn hình (F5)" },
    ],
    "File Explorer": [
      { tab: "Home", action: "open-folder", text: "Mở thư mục bài tập thực hành" },
      { tab: "View", action: "sort-name", text: "Sắp xếp tệp theo tên (Sort → Name)" },
      { tab: "Home", action: "new-folder", text: "Tạo thư mục con mới (Ctrl+Shift+N)" },
      { tab: "View", action: "show-ext", text: "Hiển thị phần mở rộng tên tệp" },
    ],
    Chrome: [
      { tab: "Address", action: "enter-url", text: "Nhập địa chỉ https://example.org vào thanh URL" },
      { tab: "Tools", action: "extract-domain", text: "Xác định phần tên miền chính (example.org)" },
      { tab: "Address", action: "check-https", text: "Kiểm tra biểu tượng khóa chứng chỉ HTTPS" },
      { tab: "Tools", action: "check-phishing", text: "Quét kiểm tra liên kết giả mạo" },
    ],
    Scratch: [
      { tab: "Control", action: "add-repeat", text: "Kéo khối lặp lại 3 lần (repeat 3)" },
      { tab: "Motion", action: "add-move", text: "Đặt khối di chuyển 10 bước vào trong và chạy" },
      { tab: "Control", action: "add-wait", text: "Thêm khối đợi 1 giây" },
      { tab: "Motion", action: "turn-right", text: "Thêm khối xoay phải 15 độ" },
    ],
  };

  function canonicalSoftware(sw) {
    const raw = String(sw || "").trim();
    if (!raw) return "";
    return SOFTWARE_ALIASES[raw.toLowerCase()] || raw;
  }

  function defaultSpotlightStepsForSoftware(sw) {
    const key = canonicalSoftware(sw);
    if (key === "Excel") {
      return [
        { menu: "Tab Formulas → AutoSum", keys: ["Alt", "="], desc: "Tự động chèn hàm =SUM() tính tổng dải ô đang chọn." },
        { menu: "Tab Data → Filter", keys: ["Ctrl", "Shift", "L"], desc: "Bật bộ lọc nhanh trên dòng tiêu đề bảng tính." },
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
      { menu: "Tab References → Table of Contents", keys: ["Alt", "S", "T"], desc: "Chèn mục lục tự động từ các Heading." },
    ];
  }

  function getCatalogForSoftware(swName) {
    const key = canonicalSoftware(swName);
    const liveRibbon = window.THP.modules?.SIMULATOR_RIBBONS?.[key];
    if (liveRibbon && liveRibbon.tabs) {
      const list = [];
      for (const [tabName, tools] of Object.entries(liveRibbon.tabs)) {
        for (const t of tools || []) {
          list.push({ tab: tabName, action: t.action, text: t.label || t.action });
        }
      }
      if (list.length) return list;
    }
    return SIMULATOR_CATALOG[key] || SIMULATOR_CATALOG.Word;
  }

  function buildDefaultStepsForSoftware(swName) {
    const key = canonicalSoftware(swName);
    const catalog = SIMULATOR_CATALOG[key] || getCatalogForSoftware(swName);
    return catalog.slice(0, 2).map((item, idx) => ({
      id: idx + 1,
      tab: item.tab,
      action: item.action,
      text: item.text,
    }));
  }

  function inferSoftwareFromChapter(chapter, practices) {
    if (!chapter) return "";
    if (chapter.software) return canonicalSoftware(chapter.software);
    const linkedPractice = (practices || []).find((p) => String(p.chapterId) === String(chapter.id) && p.software);
    if (linkedPractice) return canonicalSoftware(linkedPractice.software);
    const raw = `${chapter.id || ""} ${chapter.title || ""}`.toLowerCase();
    if (raw.includes("word") || raw.includes("ch01")) return "Word";
    if (raw.includes("excel") || raw.includes("ch02")) return "Excel";
    if (raw.includes("powerpoint") || raw.includes("ppt") || raw.includes("ch03")) return "PowerPoint";
    if (raw.includes("hệ điều hành") || raw.includes("windows") || raw.includes("file explorer") || raw.includes("ch04")) return "File Explorer";
    if (raw.includes("mạng") || raw.includes("an toàn") || raw.includes("chrome") || raw.includes("ch05")) return "Chrome";
    if (raw.includes("thuật toán") || raw.includes("scratch") || raw.includes("ch06")) return "Scratch";
    return "";
  }

  function getActiveChapters() {
    return safeList("chapters")
      .filter((c) => c.status !== "archived")
      .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
  }

  function getActiveSoftwareList() {
    const rows = safeList("softwareTitles").filter((s) => s.status !== "archived");
    if (rows.length) return rows;
    return [
      { id: "sw01", name: "Word" },
      { id: "sw02", name: "Excel" },
      { id: "sw03", name: "PowerPoint" },
      { id: "sw04", name: "File Explorer" },
      { id: "sw05", name: "Chrome" },
      { id: "sw06", name: "Scratch" },
    ];
  }

  function populateChapterSelect(selectEl, selectedId) {
    if (!selectEl) return;
    const chapters = getActiveChapters();
    selectEl.innerHTML = chapters
      .map((ch, idx) => {
        const prefix = ch.code ? `${ch.code}: ` : `Chương ${ch.order || idx + 1}: `;
        return `<option value="${escapeHtml(ch.id)}">${escapeHtml(prefix + ch.title)}</option>`;
      })
      .join("");
    if (selectedId && chapters.some((c) => String(c.id) === String(selectedId))) {
      selectEl.value = String(selectedId);
    } else if (chapters[0]) {
      selectEl.value = String(chapters[0].id);
    }
  }

  function populateSoftwareSelect(selectEl, includeAll = false, selectedValue = "") {
    if (!selectEl) return;
    const list = getActiveSoftwareList();
    const opts = includeAll ? `<option value="ALL">Tất cả phần mềm</option>` : "";
    selectEl.innerHTML =
      opts +
      list.map((s) => `<option value="${escapeHtml(s.name)}">${escapeHtml(s.name)}</option>`).join("");
    const target = canonicalSoftware(selectedValue);
    if (target && list.some((s) => canonicalSoftware(s.name) === target)) {
      const matched = list.find((s) => canonicalSoftware(s.name) === target);
      selectEl.value = matched.name;
    } else if (includeAll) {
      selectEl.value = "ALL";
    }
  }

  function bindChapterToSoftwareSync(chapterSel, swSel, onSynced) {
    if (!chapterSel || !swSel) return;
    chapterSel.addEventListener("change", () => {
      const ch = safeList("chapters").find((c) => String(c.id) === String(chapterSel.value));
      const inferred = inferSoftwareFromChapter(ch, safeList("practices"));
      if (inferred) {
        populateSoftwareSelect(swSel, false, inferred);
        onSynced?.(inferred);
      }
    });
  }

  function enrichSubmission(s, userMap, practiceMap) {
    const user = userMap.get(String(s.studentId));
    const practice = practiceMap.get(String(s.practiceId));
    const studentName = (typeof s.studentName === "string" && s.studentName.trim()) || user?.name || "Chưa rõ sinh viên";
    const practiceTitle = (typeof s.practiceTitle === "string" && s.practiceTitle.trim()) || practice?.title || "Chưa rõ bài thực hành";
    const software = canonicalSoftware(s.software || practice?.software || "") || "Chung";

    const hasSteps =
      s.completedSteps !== null &&
      s.completedSteps !== undefined &&
      s.totalSteps !== null &&
      s.totalSteps !== undefined &&
      Number.isFinite(Number(s.completedSteps)) &&
      Number.isFinite(Number(s.totalSteps));
    const stepsText = hasSteps ? `${Number(s.completedSteps)}/${Number(s.totalSteps)} bước` : "Chưa có dữ liệu";

    const noteText = typeof s.note === "string" ? s.note.trim() : "";
    const answerText = typeof s.answer === "string" ? s.answer.trim() : "";
    const studentNote = noteText || answerText || "Chưa có ghi chú";
    const studentNoteLabel = noteText ? "Ghi chú SV" : answerText ? "Bài làm SV" : "Ghi chú SV";

    const teacherFb = typeof s.teacherFeedback === "string" ? s.teacherFeedback.trim() : "";
    const legacyFb = typeof s.feedback === "string" ? s.feedback.trim() : "";
    const existingFeedback = teacherFb || legacyFb || "";

    return {
      ...s,
      studentName,
      practiceTitle,
      software,
      stepsText,
      studentNote,
      studentNoteLabel,
      existingFeedback,
    };
  }

  window.THP.pages["teacher-dashboard"] = function () {
    const kpiEl = document.getElementById("teacher-kpis");
    const recentEl = document.getElementById("teacher-pending-list");

    const render = () => {
      const subs = safeList("submissions").filter((s) => s.status !== "archived");
      const practices = safeList("practices");
      const lessons = safeList("lessons");
      const classes = safeList("classes");
      const users = safeList("users");
      const students = users.filter((u) => u.role === "student" && u.status !== "disabled");
      const pendingSubs = subs.filter((s) => s.status === "pending");

      const userMap = new Map(users.map((u) => [String(u.id), u]));
      const practiceMap = new Map(practices.map((p) => [String(p.id), p]));

      const openPractices = practices.filter((p) => !p.status || p.status === "active" || p.status === "published").length;
      const publishedLessons = lessons.filter((l) => !l.status || l.status === "published" || l.status === "active").length;

      if (kpiEl) {
        kpiEl.innerHTML = `
          <div class="card stat-card"><div><div class="stat-label">${classes.length ? "Lớp học phần phụ trách" : "Sinh viên đang học"}</div><div class="stat-value">${classes.length || students.length}</div><div class="text-muted" style="font-size:0.8rem;">${students.length} sinh viên hoạt động</div></div><div class="stat-icon">👥</div></div>
          <div class="card stat-card"><div><div class="stat-label">Bài nộp chờ chấm</div><div class="stat-value text-warning">${pendingSubs.length}</div><div class="text-muted" style="font-size:0.8rem;"><a href="teacher-grading.html">Vào chấm ngay →</a></div></div><div class="stat-icon">⏳</div></div>
          <div class="card stat-card"><div><div class="stat-label">Bài thực hành phần mềm</div><div class="stat-value">${practices.length}</div><div class="text-muted" style="font-size:0.8rem;">${openPractices} đang mở</div></div><div class="stat-icon">🛠️</div></div>
          <div class="card stat-card"><div><div class="stat-label">Bài giảng lý thuyết</div><div class="stat-value">${lessons.length}</div><div class="text-muted" style="font-size:0.8rem;">${publishedLessons} đã xuất bản</div></div><div class="stat-icon">✍️</div></div>
        `;
      }

      if (recentEl) {
        const enrichedPending = pendingSubs.map((s) => enrichSubmission(s, userMap, practiceMap));
        recentEl.innerHTML = enrichedPending.length
          ? `<div class="table-wrap"><table class="data-table">
              <thead><tr><th>Sinh viên</th><th>Bài thực hành</th><th>Phần mềm</th><th>Ngày nộp</th><th>Thao tác</th></tr></thead>
              <tbody>${enrichedPending
                .map(
                  (s) => `<tr><td><strong>${escapeHtml(s.studentName)}</strong></td><td>${escapeHtml(s.practiceTitle)}</td><td>${softwareBadge(s.software)}</td><td style="white-space:nowrap;">${formatDate(s.createdAt)}</td><td style="white-space:nowrap;"><a href="teacher-grading.html" class="btn btn-sm btn-primary">Chấm điểm</a></td></tr>`
                )
                .join("")}</tbody>
            </table></div>`
          : `<div class="alert alert-success"><span>✅</span><div>Tất cả bài nộp của sinh viên đã được chấm xong!</div></div>`;
      }
    };

    attachStateControls("teacher-pending-list", render);
    render();
  };

  window.THP.pages["teacher-practice-manage"] = function () {
    const form = document.getElementById("practice-form");
    const chapterSel = document.getElementById("pr-chapter");
    const swSel = document.getElementById("pr-sw");
    const swFilter = document.getElementById("tp-sw-filter");
    const stepsEl = document.getElementById("pr-steps");
    const stepsHintEl = document.getElementById("pr-steps-hint");
    const submitBtn = document.getElementById("pr-submit-btn");
    const cancelBtn = document.getElementById("pr-cancel-btn");
    const root = document.getElementById("teacher-practice-table");
    let editId = null;

    const updateStepsHint = () => {
      const swName = canonicalSoftware(swSel?.value || "Word");
      const catalog = getCatalogForSoftware(swName);
      const defaults = buildDefaultStepsForSoftware(swName);
      if (stepsEl) {
        stepsEl.placeholder = defaults.map((s) => `${s.tab}|${s.action}|${s.text}`).join("\n");
      }
      if (stepsHintEl) {
        stepsHintEl.textContent = `Mã Tab|action hợp lệ cho ${swName}: ${catalog
          .map((c) => `${c.tab}|${c.action}`)
          .join(", ")}.`;
      }
    };

    const resetPracticeForm = () => {
      editId = null;
      form?.reset();
      setFieldError(document.getElementById("pr-title"), "");
      setFieldError(document.getElementById("pr-expected"), "");
      setFieldError(stepsEl, "");
      populateChapterSelect(chapterSel);
      const firstCh = safeList("chapters").find((c) => String(c.id) === String(chapterSel?.value));
      const defaultSw = inferSoftwareFromChapter(firstCh, safeList("practices")) || "Word";
      populateSoftwareSelect(swSel, false, defaultSw);
      updateStepsHint();
      if (submitBtn) submitBtn.textContent = "➕ Tạo bài thực hành";
      if (cancelBtn) cancelBtn.hidden = true;
    };

    populateChapterSelect(chapterSel);
    const initCh = safeList("chapters").find((c) => String(c.id) === String(chapterSel?.value));
    populateSoftwareSelect(swSel, false, inferSoftwareFromChapter(initCh, safeList("practices")) || "Word");
    populateSoftwareSelect(swFilter, true);
    updateStepsHint();

    bindChapterToSoftwareSync(chapterSel, swSel, () => {
      setFieldError(stepsEl, "");
      updateStepsHint();
    });
    swSel?.addEventListener("change", () => {
      setFieldError(stepsEl, "");
      updateStepsHint();
    });
    cancelBtn?.addEventListener("click", resetPracticeForm);

    const render = () => {
      if (!root) return;
      const sw = swFilter?.value || "ALL";
      const chapters = safeList("chapters");
      const chapterMap = new Map(chapters.map((c) => [String(c.id), c]));
      const list = safeList("practices").filter(
        (p) => sw === "ALL" || canonicalSoftware(p.software) === canonicalSoftware(sw)
      );
      if (!list.length) {
        root.innerHTML = window.THP.ui.renderStatePlaceholder("empty");
        return;
      }
      root.innerHTML = `<div class="table-wrap"><table class="data-table">
        <thead><tr><th>Bài thực hành</th><th>Chương</th><th>Phần mềm</th><th>Độ khó</th><th>Số bước</th><th>Trạng thái</th><th>Hành động</th></tr></thead>
        <tbody>${list
          .map((p) => {
            const ch = chapterMap.get(String(p.chapterId));
            const chLabel = ch ? ch.title : p.chapterId || "Chưa gắn chương";
            const status = p.status || "active";
            return `<tr>
              <td><strong>${escapeHtml(p.title)}</strong><div class="text-muted" style="font-size:0.78rem;">${escapeHtml(p.expectedResult || "")}</div></td>
              <td style="font-size:0.84rem;">${escapeHtml(chLabel)}</td>
              <td>${softwareBadge(p.software)}</td>
              <td style="white-space:nowrap;">${escapeHtml(p.difficulty || "Cơ bản")}</td>
              <td style="white-space:nowrap;">${(p.steps || []).length} bước</td>
              <td>${statusBadge(status)}</td>
              <td style="white-space:nowrap;">
                <button type="button" class="btn btn-sm btn-secondary" data-edit-pr="${escapeHtml(p.id)}">Sửa</button>
                <button type="button" class="btn btn-sm ${status === "archived" ? "btn-success" : "btn-ghost"}" data-arch-pr="${escapeHtml(p.id)}">${status === "archived" ? "Khôi phục" : "Lưu trữ"}</button>
              </td>
            </tr>`;
          })
          .join("")}</tbody>
      </table></div>`;

      root.querySelectorAll("[data-edit-pr]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = window.THP.api.get("practices", btn.dataset.editPr);
          if (!item) return;
          editId = item.id;
          document.getElementById("pr-title").value = item.title || "";
          populateChapterSelect(chapterSel, item.chapterId);
          populateSoftwareSelect(swSel, false, item.software);
          updateStepsHint();
          document.getElementById("pr-diff").value = item.difficulty || "Cơ bản";
          document.getElementById("pr-expected").value = item.expectedResult || "";
          if (stepsEl) {
            stepsEl.value = (item.steps || [])
              .map((s) => `${s.tab || "Home"}|${s.action || ""}|${s.text || ""}`)
              .join("\n");
          }
          setFieldError(document.getElementById("pr-title"), "");
          setFieldError(document.getElementById("pr-expected"), "");
          setFieldError(stepsEl, "");
          if (submitBtn) submitBtn.textContent = "💾 Cập nhật bài thực hành";
          if (cancelBtn) cancelBtn.hidden = false;
          window.scrollTo?.({ top: 0, behavior: "smooth" });
        });
      });

      root.querySelectorAll("[data-arch-pr]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = window.THP.api.get("practices", btn.dataset.archPr);
          if (!item) return;
          const next = item.status === "archived" ? "active" : "archived";
          try {
            window.THP.api.update("practices", item.id, { status: next });
            try {
              window.THP.api.logAction("ARCHIVE_PRACTICE", item.id, `Chuyển trạng thái sang ${next}`);
            } catch {}
            if (editId !== null && String(editId) === String(item.id)) {
              resetPracticeForm();
            }
            toast(next === "archived" ? "📦 Đã lưu trữ bài thực hành." : "✓ Đã khôi phục bài thực hành.", "info");
            render();
          } catch (err) {
            toast(err?.message || "Không thể cập nhật trạng thái bài thực hành.", "danger");
          }
        });
      });
    };

    const stateCtrl = attachStateControls("teacher-practice-table", render);

    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const titleEl = document.getElementById("pr-title");
      const expEl = document.getElementById("pr-expected");
      let ok = true;
      setFieldError(titleEl, titleEl.value.trim().length < 5 ? "Tiêu đề bài thực hành tối thiểu 5 ký tự." : "");
      if (titleEl.value.trim().length < 5) ok = false;
      setFieldError(expEl, expEl.value.trim().length < 5 ? "Vui lòng nhập kết quả mong đợi (tối thiểu 5 ký tự)." : "");
      if (expEl.value.trim().length < 5) ok = false;

      const swName = canonicalSoftware(swSel?.value || "Word");
      const catalog = getCatalogForSoftware(swName);
      const actionMap = new Map(catalog.map((c) => [c.action.toLowerCase(), c]));

      const rawLines = (stepsEl?.value || "")
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      const parsedSteps = [];
      let stepError = "";
      for (let i = 0; i < rawLines.length; i++) {
        const line = rawLines[i];
        const parts = line.split("|").map((p) => p.trim());
        let actionKey = "";
        let stepText = "";
        let rawTab = "";

        if (parts.length >= 3) {
          rawTab = parts[0];
          actionKey = parts[1].toLowerCase();
          stepText = parts.slice(2).join(" | ").trim();
        } else if (parts.length === 2 && actionMap.has(parts[0].toLowerCase())) {
          actionKey = parts[0].toLowerCase();
          stepText = parts[1];
        } else if (parts.length === 2 && actionMap.has(parts[1].toLowerCase())) {
          rawTab = parts[0];
          actionKey = parts[1].toLowerCase();
        } else {
          stepError = `Dòng ${i + 1} chưa đúng định dạng "Tab|action|Mô tả bước". Mã hợp lệ cho ${swName}: ${catalog
            .map((c) => `${c.tab}|${c.action}`)
            .join(", ")}.`;
          break;
        }

        const matched = actionMap.get(actionKey);
        if (!matched) {
          stepError = `Mã thao tác "${parts[1] || parts[0]}" ở dòng ${i + 1} không khớp bộ mô phỏng ${swName}. Mã hợp lệ: ${catalog
            .map((c) => `${c.tab}|${c.action}`)
            .join(", ")}.`;
          break;
        }

        const resolvedTab =
          rawTab && catalog.some((c) => c.tab.toLowerCase() === rawTab.toLowerCase() && c.action === matched.action)
            ? catalog.find((c) => c.tab.toLowerCase() === rawTab.toLowerCase() && c.action === matched.action).tab
            : matched.tab;

        parsedSteps.push({
          id: i + 1,
          tab: resolvedTab,
          action: matched.action,
          text: stepText || matched.text,
        });
      }

      setFieldError(stepsEl, stepError);
      if (stepError) ok = false;
      if (!ok) return;

      const activeChapters = getActiveChapters();
      const existingItem = editId ? window.THP.api.get("practices", editId) : null;
      const chosenChapterId =
        (chapterSel && chapterSel.value) ||
        existingItem?.chapterId ||
        activeChapters[0]?.id ||
        "ch01";

      if (!safeList("chapters").some((c) => String(c.id) === String(chosenChapterId))) {
        toast("Vui lòng chọn một chương học hợp lệ.", "warning");
        return;
      }

      const swObj = getActiveSoftwareList().find((s) => canonicalSoftware(s.name) === swName);
      const finalSteps = parsedSteps.length ? parsedSteps : buildDefaultStepsForSoftware(swName);

      const payload = {
        chapterId: chosenChapterId,
        softwareTitleId: swObj?.id || existingItem?.softwareTitleId || null,
        software: swName,
        difficulty: document.getElementById("pr-diff").value || "Cơ bản",
        duration: existingItem?.duration || "15 phút",
        title: titleEl.value.trim(),
        description: expEl.value.trim(),
        expectedResult: expEl.value.trim(),
        status: existingItem?.status || "active",
        steps: finalSteps,
      };

      try {
        if (editId) {
          window.THP.api.update("practices", editId, payload);
          toast("✓ Đã cập nhật bài thực hành!", "success");
        } else {
          window.THP.api.create("practices", payload);
          toast("✓ Đã tạo bài thực hành phần mềm mới!", "success");
        }
        resetPracticeForm();
        stateCtrl?.syncNormal?.();
        render();
      } catch (err) {
        toast(err?.message || "Không thể lưu bài thực hành.", "danger");
      }
    });

    swFilter?.addEventListener("change", render);
    render();
  };

  window.THP.pages["teacher-lesson-manage"] = function () {
    const form = document.getElementById("lesson-form");
    const chapterSel = document.getElementById("ls-chapter");
    const swSel = document.getElementById("ls-sw");
    const submitBtn = document.getElementById("ls-submit-btn");
    const cancelBtn = document.getElementById("ls-cancel-btn");
    const root = document.getElementById("teacher-lesson-list");
    let editId = null;

    const resetLessonForm = () => {
      editId = null;
      form?.reset();
      setFieldError(document.getElementById("ls-title"), "");
      const durEl = document.getElementById("ls-duration");
      if (durEl && !durEl.value) durEl.value = "25 phút";
      populateChapterSelect(chapterSel);
      const firstCh = safeList("chapters").find((c) => String(c.id) === String(chapterSel?.value));
      populateSoftwareSelect(swSel, false, inferSoftwareFromChapter(firstCh, safeList("practices")) || "Word");
      if (submitBtn) submitBtn.textContent = "💾 Lưu bài giảng";
      if (cancelBtn) cancelBtn.hidden = true;
    };

    populateChapterSelect(chapterSel);
    const initCh = safeList("chapters").find((c) => String(c.id) === String(chapterSel?.value));
    populateSoftwareSelect(swSel, false, inferSoftwareFromChapter(initCh, safeList("practices")) || "Word");
    bindChapterToSoftwareSync(chapterSel, swSel);
    cancelBtn?.addEventListener("click", resetLessonForm);

    const render = () => {
      if (!root) return;
      const list = safeList("lessons");
      const chapters = safeList("chapters");
      const practices = safeList("practices");
      const chapterMap = new Map(chapters.map((c) => [String(c.id), c]));

      if (!list.length) {
        root.innerHTML = window.THP.ui.renderStatePlaceholder("empty");
        return;
      }

      root.innerHTML = `<div class="table-wrap"><table class="data-table">
        <thead><tr><th>Bài giảng</th><th>Chương</th><th>Phần mềm</th><th>Thời lượng</th><th>Trạng thái</th><th>Hành động</th></tr></thead>
        <tbody>${list
          .map((l) => {
            const ch = chapterMap.get(String(l.chapterId));
            const sw = canonicalSoftware(l.software) || inferSoftwareFromChapter(ch, practices) || "Chung";
            const status = l.status || "published";
            const subtitle = (l.summary || l.content || "").trim();
            return `<tr>
              <td><strong>${escapeHtml(l.title)}</strong><div class="text-muted" style="font-size:0.78rem;">${escapeHtml(subtitle)}</div></td>
              <td style="font-size:0.84rem;">${escapeHtml(ch ? ch.title : l.chapterId || "Chưa gắn chương")}</td>
              <td>${softwareBadge(sw)}</td>
              <td style="white-space:nowrap;">${escapeHtml(l.duration || "15 phút")}</td>
              <td>${statusBadge(status)}</td>
              <td style="white-space:nowrap;">
                <button type="button" class="btn btn-sm btn-secondary" data-edit-ls="${escapeHtml(l.id)}">Sửa</button>
                <button type="button" class="btn btn-sm btn-outline" data-pub-ls="${escapeHtml(l.id)}">${status === "published" ? "Chuyển chờ" : "Xuất bản"}</button>
              </td>
            </tr>`;
          })
          .join("")}</tbody>
      </table></div>`;

      root.querySelectorAll("[data-edit-ls]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = window.THP.api.get("lessons", btn.dataset.editLs);
          if (!item) return;
          const ch = chapterMap.get(String(item.chapterId));
          const sw = canonicalSoftware(item.software) || inferSoftwareFromChapter(ch, practices) || "Word";
          editId = item.id;
          document.getElementById("ls-title").value = item.title || "";
          setFieldError(document.getElementById("ls-title"), "");
          populateChapterSelect(chapterSel, item.chapterId);
          populateSoftwareSelect(swSel, false, sw);
          document.getElementById("ls-duration").value = item.duration || "15 phút";
          document.getElementById("ls-status").value = item.status || "published";
          document.getElementById("ls-summary").value = item.summary || "";
          document.getElementById("ls-content").value = item.content || "";
          if (submitBtn) submitBtn.textContent = "💾 Cập nhật bài giảng";
          if (cancelBtn) cancelBtn.hidden = false;
          window.scrollTo?.({ top: 0, behavior: "smooth" });
        });
      });

      root.querySelectorAll("[data-pub-ls]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = window.THP.api.get("lessons", btn.dataset.pubLs);
          if (!item) return;
          const currentStatus = item.status || "published";
          const next = currentStatus === "published" ? "pending" : "published";
          try {
            window.THP.api.update("lessons", item.id, { status: next });
            if (editId !== null && String(editId) === String(item.id)) {
              resetLessonForm();
            }
            toast(`Đã cập nhật trạng thái bài giảng thành "${next === "published" ? "Đã xuất bản" : "Đang chờ duyệt"}".`, "success");
            render();
          } catch (err) {
            toast(err?.message || "Không thể cập nhật trạng thái bài giảng.", "danger");
          }
        });
      });
    };

    const stateCtrl = attachStateControls("teacher-lesson-list", render);

    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const titleEl = document.getElementById("ls-title");
      if (titleEl.value.trim().length < 5) {
        setFieldError(titleEl, "Tên bài giảng tối thiểu 5 ký tự.");
        return;
      }
      setFieldError(titleEl, "");

      const activeChapters = getActiveChapters();
      const existingItem = editId ? window.THP.api.get("lessons", editId) : null;
      const chosenChapterId =
        (chapterSel && chapterSel.value) ||
        existingItem?.chapterId ||
        activeChapters[0]?.id ||
        "ch01";

      if (!safeList("chapters").some((c) => String(c.id) === String(chosenChapterId))) {
        toast("Vui lòng chọn một chương học hợp lệ.", "warning");
        return;
      }

      const swName = canonicalSoftware(swSel?.value || "Word");
      const keepExistingSpotlight =
        existingItem &&
        Array.isArray(existingItem.spotlightSteps) &&
        existingItem.spotlightSteps.length > 0 &&
        canonicalSoftware(existingItem.software) === swName;

      const payload = {
        chapterId: chosenChapterId,
        software: swName,
        title: titleEl.value.trim(),
        duration: document.getElementById("ls-duration").value.trim() || "20 phút",
        author: window.THP.auth.getCurrentUser().name,
        status: document.getElementById("ls-status").value || "published",
        summary: document.getElementById("ls-summary").value.trim(),
        content: document.getElementById("ls-content").value.trim(),
        spotlightSteps: keepExistingSpotlight
          ? existingItem.spotlightSteps
          : defaultSpotlightStepsForSoftware(swName),
      };

      try {
        if (editId) {
          window.THP.api.update("lessons", editId, payload);
          toast("✓ Đã cập nhật bài giảng!", "success");
        } else {
          window.THP.api.create("lessons", payload);
          toast("✓ Đã lưu bài giảng mới!", "success");
        }
        resetLessonForm();
        stateCtrl?.syncNormal?.();
        render();
      } catch (err) {
        toast(err?.message || "Không thể lưu bài giảng.", "danger");
      }
    });

    render();
  };

  window.THP.pages["teacher-grading"] = function () {
    const statusSel = document.getElementById("gr-status");
    const root = document.getElementById("grading-root");

    const render = () => {
      if (!root) return;
      const st = statusSel?.value || "ALL";
      const users = safeList("users");
      const practices = safeList("practices");
      const userMap = new Map(users.map((u) => [String(u.id), u]));
      const practiceMap = new Map(practices.map((p) => [String(p.id), p]));

      const list = safeList("submissions")
        .filter((s) => s.status !== "archived" && (st === "ALL" || s.status === st))
        .map((s) => enrichSubmission(s, userMap, practiceMap));

      if (!list.length) {
        root.innerHTML = window.THP.ui.renderStatePlaceholder("empty");
        return;
      }

      root.innerHTML = list
        .map((s) => {
          const scoreVal =
            s.status === "graded" &&
            s.score !== null &&
            s.score !== undefined &&
            s.score !== "" &&
            Number.isFinite(Number(s.score))
              ? String(s.score)
              : "";
          return `<article class="card mb-2">
            <div class="grading-card-grid">
              <div>
                <div style="display:flex;gap:0.45rem;align-items:center;flex-wrap:wrap;margin-bottom:0.35rem;">
                  ${softwareBadge(s.software)}
                  ${statusBadge(s.status)}
                  <span class="text-muted" style="font-size:0.8rem;">Nộp ngày ${formatDate(s.createdAt)}</span>
                </div>
                <h3>${escapeHtml(s.studentName)} — ${escapeHtml(s.practiceTitle)}</h3>
                <p style="font-size:0.86rem;margin-bottom:0.25rem;">Hoàn thành: <strong>${escapeHtml(s.stepsText)}</strong> · ${escapeHtml(s.studentNoteLabel)}: <em>"${escapeHtml(s.studentNote)}"</em></p>
              </div>
              <div>
                <div class="grading-controls-row">
                  <input type="number" min="0" max="10" step="0.5" class="form-control" id="score-${escapeHtml(s.id)}" value="${escapeHtml(scoreVal)}" placeholder="Điểm (0–10)" aria-label="Điểm số" />
                  <select class="form-select" id="st-${escapeHtml(s.id)}" data-grade-status="${escapeHtml(s.id)}" aria-label="Trạng thái chấm">
                    <option value="graded" ${s.status === "graded" ? "selected" : ""}>✓ Đạt / Đã chấm</option>
                    <option value="rejected" ${s.status === "rejected" ? "selected" : ""}>✕ Từ chối (Nộp lại)</option>
                    <option value="pending" ${s.status === "pending" ? "selected" : ""}>⏳ Giữ chờ chấm</option>
                  </select>
                </div>
                <textarea class="form-textarea" rows="2" id="fb-${escapeHtml(s.id)}" placeholder="Nhận xét chi tiết cho sinh viên...">${escapeHtml(s.existingFeedback)}</textarea>
                <button type="button" class="btn btn-sm btn-primary mt-1" data-save-grade="${escapeHtml(s.id)}" style="width:100%;">💾 Lưu kết quả chấm</button>
              </div>
            </div>
          </article>`;
        })
        .join("");

      root.querySelectorAll("[data-grade-status]").forEach((sel) => {
        sel.addEventListener("change", () => {
          const id = sel.dataset.gradeStatus;
          const scoreInput = document.getElementById(`score-${id}`);
          if (scoreInput && sel.value !== "graded") {
            scoreInput.value = "";
          }
        });
      });

      root.querySelectorAll("[data-save-grade]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.saveGrade;
          const rawScore = document.getElementById(`score-${id}`).value.trim();
          const status = document.getElementById(`st-${id}`).value;
          const fb = document.getElementById(`fb-${id}`).value.trim();

          let score = null;
          if (status === "graded") {
            if (rawScore === "") {
              toast("Vui lòng nhập điểm từ 0 đến 10 trước khi lưu trạng thái Đạt / Đã chấm!", "danger");
              return;
            }
            const parsed = Number(rawScore);
            if (!Number.isFinite(parsed) || parsed < 0 || parsed > 10) {
              toast("Điểm phải nằm trong khoảng 0 đến 10!", "danger");
              return;
            }
            score = parsed;
          } else {
            if (status === "rejected" && fb.length < 5) {
              toast("Khi từ chối bài nộp, vui lòng ghi rõ nhận xét lý do (>= 5 ký tự).", "warning");
              return;
            }
            // Khi đặt trạng thái "pending" (Giữ chờ chấm) hoặc "rejected" (Từ chối), điểm số luôn đặt về null
            score = null;
          }

          const reviewer = window.THP.auth.getCurrentUser();
          try {
            const updated = window.THP.api.update("submissions", id, {
              score,
              status,
              reviewerId: status === "pending" ? null : reviewer?.id || null,
              teacherFeedback: fb,
              feedback: fb,
            });
            try {
              window.THP.api.logAction(
                "GRADE_SUBMISSION",
                id,
                score !== null ? `Chấm ${score}/10 (${status})` : `Cập nhật trạng thái (${status})`
              );
            } catch {}
            if (status === "graded" || status === "rejected") {
              const pr = updated?.practiceId ? window.THP.api.get("practices", updated.practiceId) : null;
              const prTitle = updated?.practiceTitle || pr?.title || "bài thực hành";
              pushNotification?.({
                title:
                  status === "graded"
                    ? `Đã chấm điểm ${score}/10: ${prTitle}`
                    : `Yêu cầu chỉnh sửa & nộp lại: ${prTitle}`,
                message: fb || (status === "graded" ? "Giảng viên đã phê duyệt kết quả thực hành." : "Vui lòng xem nhận xét của giảng viên."),
                link: "student-submission-result.html",
              });
            }
            toast(
              score !== null
                ? `✓ Đã lưu điểm ${score}/10 và gửi phản hồi cho sinh viên!`
                : status === "rejected"
                  ? "✓ Đã chuyển trạng thái Từ chối kèm nhận xét để sinh viên nộp lại!"
                  : "✓ Đã đưa bài nộp về trạng thái Giữ chờ chấm!",
              "success"
            );
            render();
          } catch (err) {
            toast(err?.message || "Không thể lưu kết quả chấm bài.", "danger");
          }
        });
      });
    };

    statusSel?.addEventListener("change", render);
    attachStateControls("grading-root", render);
    render();
  };

  window.THP.pages["teacher-analysis"] = function () {
    const chartEl = document.getElementById("analysis-chart");
    const insightsEl = document.getElementById("analysis-insights");

    const render = () => {
      const attempts = safeList("quizAttempts").filter((a) => a.status !== "archived");
      const subs = safeList("submissions").filter((s) => s.status !== "archived");
      const practices = safeList("practices");
      const quizzes = safeList("quizzes");
      const chapters = safeList("chapters");
      const softwareList = getActiveSoftwareList();

      const practiceMap = new Map(practices.map((p) => [String(p.id), p]));
      const quizMap = new Map(quizzes.map((q) => [String(q.id), q]));
      const chapterMap = new Map(chapters.map((c) => [String(c.id), c]));

      const resolveAttemptSoftware = (a) => {
        if (a.software) return canonicalSoftware(a.software);
        const q = quizMap.get(String(a.quizId));
        if (q?.software) return canonicalSoftware(q.software);
        const chId = a.chapterId || q?.chapterId;
        const ch = chapterMap.get(String(chId));
        return inferSoftwareFromChapter(ch, practices);
      };

      const resolveSubSoftware = (s) => {
        if (s.software) return canonicalSoftware(s.software);
        const p = practiceMap.get(String(s.practiceId));
        if (p?.software) return canonicalSoftware(p.software);
        const ch = chapterMap.get(String(p?.chapterId));
        return inferSoftwareFromChapter(ch, practices);
      };

      const topics = softwareList.map((s) => canonicalSoftware(s.name));
      const scores = topics.map((sw) => {
        const attemptVals = attempts
          .filter((a) => resolveAttemptSoftware(a) === sw && Number.isFinite(Number(a.score)))
          .map((a) => Number(a.score));
        const subVals = subs
          .filter(
            (s) =>
              resolveSubSoftware(s) === sw &&
              s.status === "graded" &&
              s.score !== null &&
              s.score !== "" &&
              Number.isFinite(Number(s.score))
          )
          .map((s) => Number(s.score));
        const vals = [...attemptVals, ...subVals];
        const avg = vals.length ? +(vals.reduce((acc, v) => acc + v, 0) / vals.length).toFixed(1) : null;
        return { sw, avg, count: vals.length };
      });

      if (chartEl) {
        chartEl.innerHTML = `<div class="bar-chart">${scores
          .map((row) => {
            if (row.avg === null) {
              return `<div class="bar-row">
                <div>${softwareBadge(row.sw)}</div>
                <div class="progress" style="height:16px;"><div class="progress-bar" style="width:0%;"></div></div>
                <span class="text-muted" style="font-size:0.82rem;white-space:nowrap;">Chưa có dữ liệu</span>
              </div>`;
            }
            const barColor =
              row.avg < 6 ? "var(--danger-500)" : row.avg < 8 ? "var(--warning-500)" : "var(--success-500)";
            return `<div class="bar-row">
              <div>${softwareBadge(row.sw)}</div>
              <div class="progress" style="height:16px;"><div class="progress-bar" style="width:${Math.min(100, Math.max(0, row.avg * 10))}%;background:${barColor};"></div></div>
              <strong style="white-space:nowrap;">${row.avg}/10 <span class="text-muted" style="font-weight:400;font-size:0.78rem;">(${row.count} mẫu)</span></strong>
            </div>`;
          })
          .join("")}</div>`;
      }

      if (insightsEl) {
        const withData = scores.filter((r) => r.avg !== null).sort((a, b) => b.avg - a.avg);
        const noData = scores.filter((r) => r.avg === null);
        if (!withData.length) {
          insightsEl.innerHTML = `<li>Chưa có dữ liệu bài đã chấm hoặc lượt làm trắc nghiệm để phân tích năng lực lớp.</li>`;
        } else {
          const best = withData[0];
          const worst = withData[withData.length - 1];
          const lowTopics = withData.filter((r) => r.avg < 6).map((r) => `${r.sw} (${r.avg}/10)`);
          insightsEl.innerHTML = `
            <li class="mb-1"><strong>Nhóm đạt cao nhất:</strong> ${escapeHtml(best.sw)} đạt trung bình <strong>${best.avg}/10</strong> (${best.count} lượt đánh giá).</li>
            <li class="mb-1"><strong>Cần tập trung ôn luyện:</strong> ${
              lowTopics.length
                ? escapeHtml(lowTopics.join(", "))
                : `${escapeHtml(worst.sw)} hiện thấp nhất (${worst.avg}/10)`
            }.</li>
            <li><strong>Độ phủ dữ liệu:</strong> Đã có điểm ở ${withData.length}/${scores.length} mảng phần mềm${
              noData.length ? ` (chưa có mẫu ở: ${escapeHtml(noData.map((d) => d.sw).join(", "))})` : ""
            }.</li>
          `;
        }
      }
    };

    attachStateControls("analysis-chart", render);
    render();
  };

  const ANN_STORAGE_KEY = "tinhocportal_announcements_v1";
  const DEFAULT_ANNOUNCEMENTS = [
    {
      id: "ann-01",
      className: "Toàn khóa",
      author: "TS. Đỗ Hoàng Nam",
      title: "Nhắc hạn hoàn thành bài thực hành Word & Excel tuần này",
      content: "Sinh viên hoàn thành tối thiểu 2 bài thực hành mô phỏng (Định dạng tiêu đề & Tính tổng vùng ô) và làm trắc nghiệm củng cố trước Chủ nhật.",
      pinned: true,
      createdAt: "2026-12-20",
    },
    {
      id: "ann-02",
      className: "CSE122-N01",
      author: "ThS. Vũ Lan Phương",
      title: "Hướng dẫn xem nhận xét & nộp lại bài bị từ chối",
      content: "Những bài có trạng thái 'Bị từ chối' cần đọc kỹ phản hồi của giảng viên trong mục Kết quả nộp bài, sau đó thực hiện lại đủ bước và nộp lại.",
      pinned: false,
      createdAt: "2026-12-22",
    },
  ];

  function loadAnnouncements() {
    try {
      const raw = localStorage.getItem(ANN_STORAGE_KEY);
      if (!raw) {
        localStorage.setItem(ANN_STORAGE_KEY, JSON.stringify(DEFAULT_ANNOUNCEMENTS));
        return DEFAULT_ANNOUNCEMENTS.map((a) => ({ ...a }));
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : DEFAULT_ANNOUNCEMENTS.map((a) => ({ ...a }));
    } catch {
      return DEFAULT_ANNOUNCEMENTS.map((a) => ({ ...a }));
    }
  }

  function saveAnnouncements(items) {
    localStorage.setItem(ANN_STORAGE_KEY, JSON.stringify(items));
  }

  window.THP.pages["teacher-quiz-manage"] = function () {
    const form = document.getElementById("quiz-manage-form");
    const chapterSel = document.getElementById("qm-chapter");
    const swSel = document.getElementById("qm-sw");
    const submitBtn = document.getElementById("qm-submit-btn");
    const cancelBtn = document.getElementById("qm-cancel-btn");
    const root = document.getElementById("quiz-manage-list");
    let editId = null;

    const resetQuizForm = () => {
      editId = null;
      form?.reset();
      setFieldError(document.getElementById("qm-question"), "");
      setFieldError(document.getElementById("qm-explain"), "");
      populateChapterSelect(chapterSel);
      const firstCh = safeList("chapters").find((c) => String(c.id) === String(chapterSel?.value));
      populateSoftwareSelect(swSel, false, inferSoftwareFromChapter(firstCh, safeList("practices")) || "Word");
      if (submitBtn) submitBtn.textContent = "➕ Thêm câu hỏi vào ngân hàng";
      if (cancelBtn) cancelBtn.hidden = true;
    };

    populateChapterSelect(chapterSel);
    const initCh = safeList("chapters").find((c) => String(c.id) === String(chapterSel?.value));
    populateSoftwareSelect(swSel, false, inferSoftwareFromChapter(initCh, safeList("practices")) || "Word");
    bindChapterToSoftwareSync(chapterSel, swSel);
    cancelBtn?.addEventListener("click", resetQuizForm);

    const render = () => {
      if (!root) return;
      const list = safeList("quizzes");
      const chapters = safeList("chapters");
      const practices = safeList("practices");
      const chapterMap = new Map(chapters.map((c) => [String(c.id), c]));
      if (!list.length) {
        root.innerHTML = window.THP.ui.renderStatePlaceholder("empty");
        return;
      }
      root.innerHTML = `<div class="table-wrap"><table class="data-table">
        <thead><tr><th>Câu hỏi</th><th>Chương</th><th>Phần mềm</th><th>Đáp án đúng</th><th>Trạng thái</th><th>Hành động</th></tr></thead>
        <tbody>${list
          .map((q) => {
            const ch = chapterMap.get(String(q.chapterId));
            const sw = canonicalSoftware(q.software) || inferSoftwareFromChapter(ch, practices) || "Chung";
            return `<tr>
              <td style="max-width:340px;"><strong>${escapeHtml(q.question)}</strong><div class="text-muted" style="font-size:0.78rem;">💡 ${escapeHtml(q.explanation || "")}</div></td>
              <td style="font-size:0.84rem;">${escapeHtml(ch ? ch.title : q.chapterId || "—")}</td>
              <td>${softwareBadge(sw)}</td>
              <td><span class="badge badge-success">${String.fromCharCode(65 + Number(q.correctIndex || 0))}</span></td>
              <td>${statusBadge(q.status || "active")}</td>
              <td style="white-space:nowrap;">
                <button type="button" class="btn btn-sm btn-secondary" data-edit-q="${escapeHtml(q.id)}">Sửa</button>
                <button type="button" class="btn btn-sm ${q.status === "archived" ? "btn-success" : "btn-ghost"}" data-arch-q="${escapeHtml(q.id)}">${q.status === "archived" ? "Mở lại" : "Lưu trữ"}</button>
              </td>
            </tr>`;
          })
          .join("")}</tbody>
      </table></div>`;

      root.querySelectorAll("[data-edit-q]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = window.THP.api.get("quizzes", btn.dataset.editQ);
          if (!item) return;
          const ch = chapterMap.get(String(item.chapterId));
          const sw = canonicalSoftware(item.software) || inferSoftwareFromChapter(ch, practices) || "Word";
          editId = item.id;
          populateChapterSelect(chapterSel, item.chapterId);
          populateSoftwareSelect(swSel, false, sw);
          document.getElementById("qm-question").value = item.question || "";
          const opts = Array.isArray(item.options) ? item.options : [];
          document.getElementById("qm-a").value = opts[0] || "";
          document.getElementById("qm-b").value = opts[1] || "";
          document.getElementById("qm-c").value = opts[2] || "";
          document.getElementById("qm-d").value = opts[3] || "";
          document.getElementById("qm-correct").value = String(Number(item.correctIndex || 0));
          document.getElementById("qm-explain").value = item.explanation || "";
          setFieldError(document.getElementById("qm-question"), "");
          setFieldError(document.getElementById("qm-explain"), "");
          if (submitBtn) submitBtn.textContent = "💾 Cập nhật câu hỏi";
          if (cancelBtn) cancelBtn.hidden = false;
          window.scrollTo?.({ top: 0, behavior: "smooth" });
        });
      });

      root.querySelectorAll("[data-arch-q]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = window.THP.api.get("quizzes", btn.dataset.archQ);
          if (!item) return;
          const next = item.status === "archived" ? "active" : "archived";
          try {
            window.THP.api.update("quizzes", item.id, { status: next });
            if (editId !== null && String(editId) === String(item.id)) {
              resetQuizForm();
            }
            toast(next === "active" ? "✓ Đã mở lại câu hỏi." : "📦 Đã lưu trữ câu hỏi.", "info");
            render();
          } catch (err) {
            toast(err?.message || "Không thể cập nhật trạng thái câu hỏi.", "danger");
          }
        });
      });
    };

    const stateCtrl = attachStateControls("quiz-manage-list", render);

    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const qEl = document.getElementById("qm-question");
      const explainEl = document.getElementById("qm-explain");
      const qText = (qEl?.value || "").trim();
      const explainText = (explainEl?.value || "").trim();
      const opts = [
        document.getElementById("qm-a").value.trim(),
        document.getElementById("qm-b").value.trim(),
        document.getElementById("qm-c").value.trim(),
        document.getElementById("qm-d").value.trim(),
      ].filter(Boolean);

      if (qText.length < 8) {
        setFieldError(qEl, "Nội dung câu hỏi cần ít nhất 8 ký tự.");
        return;
      }
      setFieldError(qEl, "");

      if (opts.length < 2) {
        toast("Vui lòng nhập tối thiểu 2 phương án trả lời.", "warning");
        return;
      }
      const uniqueOpts = new Set(opts.map((o) => o.toLowerCase()));
      if (uniqueOpts.size !== opts.length) {
        toast("Các phương án trả lời không được trùng nội dung nhau!", "warning");
        return;
      }
      const correctIndex = Number(document.getElementById("qm-correct").value);
      if (correctIndex >= opts.length) {
        toast("Đáp án đúng phải thuộc danh sách phương án đã nhập.", "warning");
        return;
      }
      if (explainText.length < 5) {
        setFieldError(explainEl, "Vui lòng nhập giải thích đáp án (tối thiểu 5 ký tự).");
        return;
      }
      setFieldError(explainEl, "");

      const swVal = canonicalSoftware(swSel?.value || "Word");
      const activeChapters = getActiveChapters();
      const practices = safeList("practices");
      const existingItem = editId ? window.THP.api.get("quizzes", editId) : null;
      const chosenChapterId =
        (chapterSel && chapterSel.value) ||
        existingItem?.chapterId ||
        activeChapters.find((c) => inferSoftwareFromChapter(c, practices) === swVal)?.id ||
        activeChapters[0]?.id ||
        "ch01";

      const payload = {
        chapterId: chosenChapterId,
        software: swVal,
        question: qText,
        options: opts,
        correctIndex,
        explanation: explainText,
        status: existingItem?.status || "active",
      };

      try {
        if (editId) {
          window.THP.api.update("quizzes", editId, payload);
          toast("✓ Đã cập nhật câu hỏi trắc nghiệm!", "success");
        } else {
          window.THP.api.create("quizzes", payload);
          toast("✓ Đã thêm câu hỏi mới vào ngân hàng đề!", "success");
        }
        resetQuizForm();
        stateCtrl?.syncNormal?.();
        render();
      } catch (err) {
        toast(err?.message || "Không thể lưu câu hỏi trắc nghiệm.", "danger");
      }
    });

    render();
  };

  window.THP.pages["teacher-class-management"] = function () {
    const root = document.getElementById("class-mgmt-root");
    if (!root) return;

    const render = () => {
      const storedClasses = safeList("classes");
      const students = safeList("users").filter((u) => u.role === "student");
      const submissions = safeList("submissions").filter((s) => s.status !== "archived");
      const practices = safeList("practices").filter((p) => p.status !== "archived");

      const classes = storedClasses.length
        ? storedClasses
        : (() => {
            const grouped = new Map();
            students.forEach((st) => {
              const code = (st.className || "CSE122-N01").trim() || "CSE122-N01";
              if (!grouped.has(code)) grouped.set(code, []);
              grouped.get(code).push(st);
            });
            if (!grouped.size) {
              grouped.set("CSE122-N01", []);
            }
            return Array.from(grouped.entries()).map(([code, members]) => {
              const memberIds = new Set(members.map((m) => String(m.id)));
              const classSubs = submissions.filter((s) => memberIds.has(String(s.studentId)));
              const denom = Math.max(1, members.length * Math.max(1, practices.length));
              const avgProgress = members.length ? Math.min(100, Math.round((classSubs.length / denom) * 100)) : 0;
              return {
                code,
                name: `Tin học đại cương — Nhóm ${code}`,
                schedule: "Phòng máy thực hành CSE122",
                studentCount: members.length,
                avgProgress,
                status: "active",
              };
            });
          })();

      root.innerHTML = `
        <div class="grid grid-3 mb-3">
          ${classes
            .map(
              (c) => `<div class="card card-hover">
                <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:0.4rem;"><span class="badge badge-primary">${escapeHtml(c.code)}</span>${statusBadge(c.status)}</div>
                <h3 class="mt-1">${escapeHtml(c.name)}</h3>
                <p style="font-size:0.84rem;">${escapeHtml(c.schedule)}</p>
                <div style="font-size:0.84rem;margin-bottom:0.4rem;">Sĩ số: <strong>${c.studentCount}</strong> · Tiến độ nộp bài TB: <strong>${c.avgProgress}%</strong></div>
                <div class="progress"><div class="progress-bar" style="width:${c.avgProgress}%"></div></div>
              </div>`
            )
            .join("")}
        </div>
        <div class="card">
          <div class="card-header"><h3 style="margin:0;">Danh sách sinh viên (${students.length})</h3></div>
          ${
            students.length
              ? `<div class="table-wrap"><table class="data-table">
                  <thead><tr><th>MSSV</th><th>Họ tên</th><th>Email</th><th>Lớp</th><th>Bài đã nộp</th><th>Trạng thái</th></tr></thead>
                  <tbody>${students
                    .map((s) => {
                      const count = submissions.filter((sub) => String(sub.studentId) === String(s.id)).length;
                      return `<tr><td class="mono">${escapeHtml(s.studentCode || s.id)}</td><td><strong>${escapeHtml(s.name)}</strong></td><td>${escapeHtml(s.email)}</td><td style="white-space:nowrap;">${escapeHtml(s.className || "CSE122-N01")}</td><td><strong>${count}</strong></td><td>${statusBadge(s.status)}</td></tr>`;
                    })
                    .join("")}</tbody>
                </table></div>`
              : window.THP.ui.renderStatePlaceholder("empty")
          }
        </div>`;
    };

    attachStateControls("class-mgmt-root", render);
    render();
  };

  window.THP.pages["teacher-announcements"] = function () {
    const form = document.getElementById("ann-form");
    const root = document.getElementById("ann-list");
    if (!root) return;

    const render = () => {
      const list = loadAnnouncements().sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
      if (!list.length) {
        root.innerHTML = window.THP.ui.renderStatePlaceholder("empty");
        return;
      }
      root.innerHTML = list
        .map(
          (a) => `<article class="card mb-2">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.35rem;gap:0.5rem;flex-wrap:wrap;">
              <span class="badge badge-primary">${escapeHtml(a.className)}</span>
              <span class="text-muted" style="font-size:0.8rem;">${formatDate(a.createdAt)} · ${escapeHtml(a.author)}</span>
            </div>
            <h3>${a.pinned ? "📌 " : ""}${escapeHtml(a.title)}</h3>
            <p style="margin:0 0 0.65rem;font-size:0.9rem;">${escapeHtml(a.content)}</p>
            <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
              <button type="button" class="btn btn-sm btn-secondary" data-pin-ann="${escapeHtml(a.id)}">${a.pinned ? "Bỏ ghim" : "📌 Ghim tin"}</button>
              <button type="button" class="btn btn-sm btn-ghost" data-del-ann="${escapeHtml(a.id)}">Xóa</button>
            </div>
          </article>`
        )
        .join("");

      root.querySelectorAll("[data-pin-ann]").forEach((btn) => {
        btn.addEventListener("click", () => {
          try {
            const all = loadAnnouncements();
            const target = all.find((item) => String(item.id) === String(btn.dataset.pinAnn));
            if (!target) return;
            target.pinned = !target.pinned;
            saveAnnouncements(all);
            toast(target.pinned ? "📌 Đã ghim thông báo lên đầu trang." : "Đã bỏ ghim thông báo.", "info");
            render();
          } catch (err) {
            toast(err?.message || "Không thể cập nhật trạng thái ghim.", "danger");
          }
        });
      });

      root.querySelectorAll("[data-del-ann]").forEach((btn) => {
        btn.addEventListener("click", () => {
          try {
            const all = loadAnnouncements().filter((item) => String(item.id) !== String(btn.dataset.delAnn));
            saveAnnouncements(all);
            toast("🗑️ Đã xóa thông báo lớp học.", "info");
            render();
          } catch (err) {
            toast(err?.message || "Không thể xóa thông báo.", "danger");
          }
        });
      });
    };

    const stateCtrl = attachStateControls("ann-list", render);

    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const titleEl = document.getElementById("ann-title");
      const contentEl = document.getElementById("ann-content");
      const title = (titleEl?.value || "").trim();
      const content = (contentEl?.value || "").trim();
      let ok = true;
      setFieldError(titleEl, title.length < 4 ? "Tiêu đề thông báo tối thiểu 4 ký tự." : "");
      if (title.length < 4) ok = false;
      setFieldError(contentEl, content.length < 6 ? "Nội dung thông báo tối thiểu 6 ký tự." : "");
      if (content.length < 6) ok = false;
      if (!ok) return;

      try {
        const all = loadAnnouncements();
        const record = {
          id: "ann-" + Date.now(),
          className: document.getElementById("ann-class").value,
          author: window.THP.auth.getCurrentUser().name,
          title,
          content,
          pinned: Boolean(document.getElementById("ann-pin").checked),
          createdAt: new Date().toISOString().slice(0, 10),
        };
        all.unshift(record);
        saveAnnouncements(all);
        try {
          window.THP.api.logAction("POST_ANNOUNCEMENT", record.className, record.title);
        } catch {}
        pushNotification?.({
          title: `[${record.className}] ${record.title}`,
          message: record.content,
          link: "notifications.html",
        });
        form.reset();
        stateCtrl?.syncNormal?.();
        toast("📢 Đã đăng thông báo tới lớp học!", "success");
        render();
      } catch (err) {
        toast(err?.message || "Không thể lưu thông báo lớp học.", "danger");
      }
    });

    render();
  };

  // Chốt chặn phân quyền Runtime cho toàn bộ 8 trang Giảng viên (đồng bộ với pages-admin.js)
  const TEACHER_PAGES = [
    "teacher-dashboard",
    "teacher-practice-manage",
    "teacher-lesson-manage",
    "teacher-grading",
    "teacher-analysis",
    "teacher-quiz-manage",
    "teacher-class-management",
    "teacher-announcements",
  ];

  for (const name of TEACHER_PAGES) {
    const init = window.THP.pages[name];
    if (typeof init !== "function") continue;
    window.THP.pages[name] = function () {
      const main = document.querySelector("main");
      function checkTeacher(event) {
        if (window.THP.auth.getCurrentUser().role === "teacher") return true;
        event?.preventDefault();
        event?.stopImmediatePropagation();
        window.location.replace("403.html?required=teacher");
        return false;
      }
      if (!checkTeacher()) return;
      if (main) {
        main.addEventListener("submit", checkTeacher, true);
        main.addEventListener("click", checkTeacher, true);
      }
      try {
        init();
      } catch (error) {
        console.error("Không tải được trang giảng viên.", error);
        if (main) {
          const p = document.createElement("p");
          p.setAttribute("role", "alert");
          p.textContent = "Không tải được dữ liệu giảng viên. Hãy tải lại trang.";
          main.replaceChildren(p);
        }
      }
    };
  }
})();
