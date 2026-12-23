/**
 * Controllers for Teacher Pages (Giảng viên)
 */
(function () {
  window.THP = window.THP || {};
  window.THP.pages = window.THP.pages || {};

  const { escapeHtml, softwareBadge, statusBadge, formatDate, toast, setFieldError, attachStateControls } = window.THP.ui;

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

  function canonicalSoftware(sw) {
    const raw = String(sw || "").trim();
    if (!raw) return "";
    return SOFTWARE_ALIASES[raw.toLowerCase()] || raw;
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
    if (target && list.some((s) => s.name === target)) {
      selectEl.value = target;
    } else if (includeAll) {
      selectEl.value = "ALL";
    }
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

    const kpiEl = document.getElementById("teacher-kpis");
    if (kpiEl) {
      kpiEl.innerHTML = `
        <div class="card stat-card"><div><div class="stat-label">${classes.length ? "Lớp học phần phụ trách" : "Sinh viên đang học"}</div><div class="stat-value">${classes.length || students.length}</div><div class="text-muted" style="font-size:0.8rem;">${students.length} sinh viên hoạt động</div></div><div class="stat-icon">👥</div></div>
        <div class="card stat-card"><div><div class="stat-label">Bài nộp chờ chấm</div><div class="stat-value text-warning">${pendingSubs.length}</div><div class="text-muted" style="font-size:0.8rem;"><a href="teacher-grading.html">Vào chấm ngay →</a></div></div><div class="stat-icon">⏳</div></div>
        <div class="card stat-card"><div><div class="stat-label">Bài thực hành phần mềm</div><div class="stat-value">${practices.length}</div><div class="text-muted" style="font-size:0.8rem;">${openPractices} đang mở</div></div><div class="stat-icon">🛠️</div></div>
        <div class="card stat-card"><div><div class="stat-label">Bài giảng lý thuyết</div><div class="stat-value">${lessons.length}</div><div class="text-muted" style="font-size:0.8rem;">${publishedLessons} đã xuất bản</div></div><div class="stat-icon">✍️</div></div>
      `;
    }

    const recentEl = document.getElementById("teacher-pending-list");
    if (recentEl) {
      const enrichedPending = pendingSubs.map((s) => enrichSubmission(s, userMap, practiceMap));
      recentEl.innerHTML = enrichedPending.length
        ? `<div class="table-wrap"><table class="data-table">
            <thead><tr><th>Sinh viên</th><th>Bài thực hành</th><th>Phần mềm</th><th>Ngày nộp</th><th>Thao tác</th></tr></thead>
            <tbody>${enrichedPending
              .map(
                (s) => `<tr><td><strong>${escapeHtml(s.studentName)}</strong></td><td>${escapeHtml(s.practiceTitle)}</td><td>${softwareBadge(s.software)}</td><td>${formatDate(s.createdAt)}</td><td><a href="teacher-grading.html" class="btn btn-sm btn-primary">Chấm điểm</a></td></tr>`
              )
              .join("")}</tbody>
          </table></div>`
        : `<div class="alert alert-success"><span>✅</span><div>Tất cả bài nộp của sinh viên đã được chấm xong!</div></div>`;
    }
  };

  window.THP.pages["teacher-practice-manage"] = function () {
    const form = document.getElementById("practice-form");
    const chapterSel = document.getElementById("pr-chapter");
    const swSel = document.getElementById("pr-sw");
    const swFilter = document.getElementById("tp-sw-filter");
    const root = document.getElementById("teacher-practice-table");
    let editId = null;

    populateChapterSelect(chapterSel);
    populateSoftwareSelect(swSel, false);
    populateSoftwareSelect(swFilter, true);

    const render = () => {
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
              <td>${escapeHtml(p.difficulty || "Cơ bản")}</td>
              <td>${(p.steps || []).length} bước</td>
              <td>${statusBadge(status)}</td>
              <td style="white-space:nowrap;">
                <button class="btn btn-sm btn-secondary" data-edit-pr="${escapeHtml(p.id)}">Sửa</button>
                <button class="btn btn-sm ${status === "archived" ? "btn-success" : "btn-ghost"}" data-arch-pr="${escapeHtml(p.id)}">${status === "archived" ? "Khôi phục" : "Lưu trữ"}</button>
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
          document.getElementById("pr-diff").value = item.difficulty || "Cơ bản";
          document.getElementById("pr-expected").value = item.expectedResult || "";
          document.getElementById("pr-steps").value = (item.steps || [])
            .map((s) => `${s.tab || "Home"}|${s.action || ""}|${s.text || ""}`)
            .join("\n");
          document.getElementById("pr-submit-btn").textContent = "💾 Cập nhật bài thực hành";
          window.scrollTo?.({ top: 0, behavior: "smooth" });
        });
      });

      root.querySelectorAll("[data-arch-pr]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = window.THP.api.get("practices", btn.dataset.archPr);
          if (!item) return;
          const next = item.status === "archived" ? "active" : "archived";
          window.THP.api.update("practices", item.id, { status: next });
          try {
            window.THP.api.logAction("ARCHIVE_PRACTICE", item.id, `Chuyển trạng thái sang ${next}`);
          } catch {}
          toast(next === "archived" ? "📦 Đã lưu trữ bài thực hành." : "✓ Đã khôi phục bài thực hành.", "info");
          render();
        });
      });
    };

    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const titleEl = document.getElementById("pr-title");
      const expEl = document.getElementById("pr-expected");
      const stepsEl = document.getElementById("pr-steps");
      let ok = true;
      setFieldError(titleEl, titleEl.value.trim().length < 5 ? "Tiêu đề bài thực hành tối thiểu 5 ký tự." : "");
      if (titleEl.value.trim().length < 5) ok = false;
      setFieldError(expEl, expEl.value.trim().length < 5 ? "Vui lòng nhập kết quả mong đợi." : "");
      if (expEl.value.trim().length < 5) ok = false;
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

      const swName = canonicalSoftware(swSel?.value || "Word");
      const swObj = getActiveSoftwareList().find((s) => canonicalSoftware(s.name) === swName);

      const parsedSteps = stepsEl.value
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line, i) => {
          const parts = line.split("|");
          return {
            id: i + 1,
            tab: (parts[0] || "Home").trim(),
            action: (parts[1] || "bold").trim(),
            text: (parts[2] || line).trim(),
          };
        });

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
        steps: parsedSteps.length
          ? parsedSteps
          : [{ id: 1, tab: "Home", action: "bold", text: "Thực hiện thao tác cơ bản trên tab Home." }],
      };

      if (editId) {
        window.THP.api.update("practices", editId, payload);
        toast("✓ Đã cập nhật bài thực hành!", "success");
        editId = null;
        document.getElementById("pr-submit-btn").textContent = "➕ Tạo bài thực hành";
      } else {
        window.THP.api.create("practices", payload);
        toast("✓ Đã tạo bài thực hành phần mềm mới!", "success");
      }
      form.reset();
      populateChapterSelect(chapterSel);
      populateSoftwareSelect(swSel, false);
      render();
    });

    swFilter?.addEventListener("change", render);
    attachStateControls("teacher-practice-table", render);
    render();
  };

  window.THP.pages["teacher-lesson-manage"] = function () {
    const form = document.getElementById("lesson-form");
    const chapterSel = document.getElementById("ls-chapter");
    const swSel = document.getElementById("ls-sw");
    const root = document.getElementById("teacher-lesson-list");
    let editId = null;

    populateChapterSelect(chapterSel);
    populateSoftwareSelect(swSel, false);

    const render = () => {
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
              <td>${escapeHtml(l.duration || "15 phút")}</td>
              <td>${statusBadge(status)}</td>
              <td style="white-space:nowrap;">
                <button class="btn btn-sm btn-secondary" data-edit-ls="${escapeHtml(l.id)}">Sửa</button>
                <button class="btn btn-sm btn-outline" data-pub-ls="${escapeHtml(l.id)}">${status === "published" ? "Chuyển chờ" : "Xuất bản"}</button>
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
          populateChapterSelect(chapterSel, item.chapterId);
          populateSoftwareSelect(swSel, false, sw);
          document.getElementById("ls-duration").value = item.duration || "15 phút";
          document.getElementById("ls-status").value = item.status || "published";
          document.getElementById("ls-summary").value = item.summary || "";
          document.getElementById("ls-content").value = item.content || "";
          const submitBtn = document.getElementById("ls-submit-btn");
          if (submitBtn) submitBtn.textContent = "💾 Cập nhật bài giảng";
          window.scrollTo?.({ top: 0, behavior: "smooth" });
        });
      });

      root.querySelectorAll("[data-pub-ls]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = window.THP.api.get("lessons", btn.dataset.pubLs);
          if (!item) return;
          const currentStatus = item.status || "published";
          const next = currentStatus === "published" ? "pending" : "published";
          window.THP.api.update("lessons", item.id, { status: next });
          toast(`Đã cập nhật trạng thái bài giảng thành "${next === "published" ? "Đã xuất bản" : "Đang chờ duyệt"}".`, "success");
          render();
        });
      });
    };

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

      const payload = {
        chapterId: chosenChapterId,
        software: canonicalSoftware(swSel?.value || "Word"),
        title: titleEl.value.trim(),
        duration: document.getElementById("ls-duration").value.trim() || "20 phút",
        author: window.THP.auth.getCurrentUser().name,
        status: document.getElementById("ls-status").value || "published",
        summary: document.getElementById("ls-summary").value.trim(),
        content: document.getElementById("ls-content").value.trim(),
        spotlightSteps: existingItem?.spotlightSteps || [
          { menu: "Home → Định dạng", keys: ["Ctrl", "B"], desc: "Áp dụng thao tác trọng tâm của bài giảng." },
          { menu: "Insert → Đối tượng", keys: ["Alt", "N"], desc: "Chèn bảng, ảnh hoặc sơ đồ minh họa." },
        ],
      };

      if (editId) {
        window.THP.api.update("lessons", editId, payload);
        toast("✓ Đã cập nhật bài giảng!", "success");
        editId = null;
        const submitBtn = document.getElementById("ls-submit-btn");
        if (submitBtn) submitBtn.textContent = "💾 Lưu bài giảng";
      } else {
        window.THP.api.create("lessons", payload);
        toast("✓ Đã lưu bài giảng mới!", "success");
      }
      form.reset();
      populateChapterSelect(chapterSel);
      populateSoftwareSelect(swSel, false);
      render();
    });

    attachStateControls("teacher-lesson-list", render);
    render();
  };

  window.THP.pages["teacher-grading"] = function () {
    const statusSel = document.getElementById("gr-status");
    const root = document.getElementById("grading-root");

    const render = () => {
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
            s.score !== null && s.score !== undefined && s.score !== "" && Number.isFinite(Number(s.score))
              ? String(s.score)
              : "";
          return `<article class="card mb-2">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:0.75rem;">
              <div style="flex:1;min-width:240px;">
                <div style="display:flex;gap:0.45rem;align-items:center;flex-wrap:wrap;margin-bottom:0.35rem;">
                  ${softwareBadge(s.software)}
                  ${statusBadge(s.status)}
                  <span class="text-muted" style="font-size:0.8rem;">Nộp ngày ${formatDate(s.createdAt)}</span>
                </div>
                <h3>${escapeHtml(s.studentName)} — ${escapeHtml(s.practiceTitle)}</h3>
                <p style="font-size:0.86rem;margin-bottom:0.25rem;">Hoàn thành: <strong>${escapeHtml(s.stepsText)}</strong> · ${escapeHtml(s.studentNoteLabel)}: <em>"${escapeHtml(s.studentNote)}"</em></p>
              </div>
              <div style="min-width:280px;flex:0 1 340px;">
                <div style="display:flex;gap:0.5rem;margin-bottom:0.5rem;">
                  <input type="number" min="0" max="10" step="0.5" class="form-control" id="score-${escapeHtml(s.id)}" value="${escapeHtml(scoreVal)}" placeholder="Nhập điểm (0–10)" aria-label="Điểm số" />
                  <select class="form-select" id="st-${escapeHtml(s.id)}" aria-label="Trạng thái chấm">
                    <option value="graded" ${s.status === "graded" ? "selected" : ""}>✓ Đạt / Đã chấm</option>
                    <option value="rejected" ${s.status === "rejected" ? "selected" : ""}>✕ Từ chối (Nộp lại)</option>
                    <option value="pending" ${s.status === "pending" ? "selected" : ""}>⏳ Giữ chờ chấm</option>
                  </select>
                </div>
                <textarea class="form-textarea" rows="2" id="fb-${escapeHtml(s.id)}" placeholder="Nhận xét chi tiết cho sinh viên...">${escapeHtml(s.existingFeedback)}</textarea>
                <button class="btn btn-sm btn-primary mt-1" data-save-grade="${escapeHtml(s.id)}" style="width:100%;">💾 Lưu kết quả chấm</button>
              </div>
            </div>
          </article>`;
        })
        .join("");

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
            if (rawScore !== "") {
              const parsed = Number(rawScore);
              if (!Number.isFinite(parsed) || parsed < 0 || parsed > 10) {
                toast("Điểm phải nằm trong khoảng 0 đến 10!", "danger");
                return;
              }
              score = status === "pending" ? parsed : null;
            }
          }

          const reviewer = window.THP.auth.getCurrentUser();
          window.THP.api.update("submissions", id, {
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
          toast(
            score !== null
              ? `✓ Đã lưu điểm ${score}/10 và gửi phản hồi cho sinh viên!`
              : "✓ Đã cập nhật trạng thái bài nộp cho sinh viên!",
            "success"
          );
          render();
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
        return [...DEFAULT_ANNOUNCEMENTS];
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [...DEFAULT_ANNOUNCEMENTS];
    } catch {
      return [...DEFAULT_ANNOUNCEMENTS];
    }
  }

  function saveAnnouncements(items) {
    localStorage.setItem(ANN_STORAGE_KEY, JSON.stringify(items));
  }

  window.THP.pages["teacher-quiz-manage"] = function () {
    const form = document.getElementById("quiz-manage-form");
    const chapterSel = document.getElementById("qm-chapter");
    const swSel = document.getElementById("qm-sw");
    const root = document.getElementById("quiz-manage-list");

    populateChapterSelect(chapterSel);
    populateSoftwareSelect(swSel, false);

    const render = () => {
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
              <td><button class="btn btn-sm btn-ghost" data-arch-q="${escapeHtml(q.id)}">${q.status === "archived" ? "Mở lại" : "Lưu trữ"}</button></td>
            </tr>`;
          })
          .join("")}</tbody>
      </table></div>`;
      root.querySelectorAll("[data-arch-q]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = window.THP.api.get("quizzes", btn.dataset.archQ);
          if (!item) return;
          window.THP.api.update("quizzes", item.id, { status: item.status === "archived" ? "active" : "archived" });
          toast(item.status === "archived" ? "✓ Đã mở lại câu hỏi." : "📦 Đã lưu trữ câu hỏi.", "info");
          render();
        });
      });
    };
    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const qText = document.getElementById("qm-question").value.trim();
      const opts = [
        document.getElementById("qm-a").value.trim(),
        document.getElementById("qm-b").value.trim(),
        document.getElementById("qm-c").value.trim(),
        document.getElementById("qm-d").value.trim(),
      ].filter(Boolean);
      if (qText.length < 8) {
        toast("Câu hỏi cần ít nhất 8 ký tự.", "warning");
        return;
      }
      if (opts.length < 2) {
        toast("Vui lòng nhập tối thiểu 2 phương án trả lời.", "warning");
        return;
      }
      const correctIndex = Number(document.getElementById("qm-correct").value);
      if (correctIndex >= opts.length) {
        toast("Đáp án đúng phải thuộc danh sách phương án đã nhập.", "warning");
        return;
      }
      const swVal = canonicalSoftware(swSel?.value || "Word");
      const activeChapters = getActiveChapters();
      const practices = safeList("practices");
      const chosenChapterId =
        (chapterSel && chapterSel.value) ||
        activeChapters.find((c) => inferSoftwareFromChapter(c, practices) === swVal)?.id ||
        activeChapters[0]?.id ||
        "ch01";
      window.THP.api.create("quizzes", {
        chapterId: chosenChapterId,
        software: swVal,
        question: qText,
        options: opts,
        correctIndex,
        explanation: document.getElementById("qm-explain").value.trim(),
        status: "active",
      });
      form.reset();
      populateChapterSelect(chapterSel);
      populateSoftwareSelect(swSel, false);
      toast("✓ Đã thêm câu hỏi mới vào ngân hàng đề!", "success");
      render();
    });
    attachStateControls("quiz-manage-list", render);
    render();
  };

  window.THP.pages["teacher-class-management"] = function () {
    const root = document.getElementById("class-mgmt-root");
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

    if (root) {
      root.innerHTML = `
        <div class="grid grid-3 mb-3">
          ${classes
            .map(
              (c) => `<div class="card card-hover">
                <div style="display:flex;justify-content:space-between;"><span class="badge badge-primary">${escapeHtml(c.code)}</span>${statusBadge(c.status)}</div>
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
          <div class="table-wrap"><table class="data-table">
            <thead><tr><th>MSSV</th><th>Họ tên</th><th>Email</th><th>Lớp</th><th>Bài đã nộp</th><th>Trạng thái</th></tr></thead>
            <tbody>${students
              .map((s) => {
                const count = submissions.filter((sub) => String(sub.studentId) === String(s.id)).length;
                return `<tr><td class="mono">${escapeHtml(s.studentCode || s.id)}</td><td><strong>${escapeHtml(s.name)}</strong></td><td>${escapeHtml(s.email)}</td><td>${escapeHtml(s.className || "CSE122-N01")}</td><td><strong>${count}</strong></td><td>${statusBadge(s.status)}</td></tr>`;
              })
              .join("")}</tbody>
          </table></div>
        </div>`;
    }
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
            <p style="margin:0;font-size:0.9rem;">${escapeHtml(a.content)}</p>
          </article>`
        )
        .join("");
    };
    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = document.getElementById("ann-title").value.trim();
      const content = document.getElementById("ann-content").value.trim();
      if (title.length < 4 || content.length < 6) {
        toast("Vui lòng nhập tiêu đề (>= 4 ký tự) và nội dung thông báo (>= 6 ký tự).", "warning");
        return;
      }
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
      form.reset();
      toast("📢 Đã đăng thông báo tới lớp học!", "success");
      render();
    });
    attachStateControls("ann-list", render);
    render();
  };
})();
