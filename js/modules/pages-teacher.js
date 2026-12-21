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

  window.THP.pages["teacher-dashboard"] = function () {
    const subs = safeList("submissions");
    const practices = safeList("practices");
    const lessons = safeList("lessons");
    const classes = safeList("classes");
    const pendingSubs = subs.filter((s) => s.status === "pending");

    const kpiEl = document.getElementById("teacher-kpis");
    if (kpiEl) {
      kpiEl.innerHTML = `
        <div class="card stat-card"><div><div class="stat-label">Lớp học phần phụ trách</div><div class="stat-value">${classes.length}</div><div class="text-muted" style="font-size:0.8rem;">125 sinh viên đang học</div></div><div class="stat-icon">👥</div></div>
        <div class="card stat-card"><div><div class="stat-label">Bài nộp chờ chấm</div><div class="stat-value text-warning">${pendingSubs.length}</div><div class="text-muted" style="font-size:0.8rem;"><a href="teacher-grading.html">Vào chấm ngay →</a></div></div><div class="stat-icon">⏳</div></div>
        <div class="card stat-card"><div><div class="stat-label">Bài thực hành phần mềm</div><div class="stat-value">${practices.length}</div><div class="text-muted" style="font-size:0.8rem;">${practices.filter((p) => p.status === "active").length} đang mở</div></div><div class="stat-icon">🛠️</div></div>
        <div class="card stat-card"><div><div class="stat-label">Bài giảng lý thuyết</div><div class="stat-value">${lessons.length}</div><div class="text-muted" style="font-size:0.8rem;">Kèm hoạt ảnh phím tắt</div></div><div class="stat-icon">✍️</div></div>
      `;
    }

    const recentEl = document.getElementById("teacher-pending-list");
    if (recentEl) {
      recentEl.innerHTML = pendingSubs.length
        ? `<div class="table-wrap"><table class="data-table">
            <thead><tr><th>Sinh viên</th><th>Bài thực hành</th><th>Phần mềm</th><th>Ngày nộp</th><th>Thao tác</th></tr></thead>
            <tbody>${pendingSubs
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
    const swFilter = document.getElementById("tp-sw-filter");
    const root = document.getElementById("teacher-practice-table");
    let editId = null;

    const render = () => {
      const sw = swFilter?.value || "ALL";
      const list = window.THP.api.list("practices").filter((p) => sw === "ALL" || p.software === sw);
      if (!list.length) {
        root.innerHTML = window.THP.ui.renderStatePlaceholder("empty");
        return;
      }
      root.innerHTML = `<div class="table-wrap"><table class="data-table">
        <thead><tr><th>Bài thực hành</th><th>Phần mềm</th><th>Độ khó</th><th>Số bước</th><th>Trạng thái</th><th>Hành động</th></tr></thead>
        <tbody>${list
          .map(
            (p) => `<tr>
              <td><strong>${escapeHtml(p.title)}</strong><div class="text-muted" style="font-size:0.78rem;">${escapeHtml(p.expectedResult)}</div></td>
              <td>${softwareBadge(p.software)}</td>
              <td>${escapeHtml(p.difficulty)}</td>
              <td>${(p.steps || []).length} bước</td>
              <td>${statusBadge(p.status)}</td>
              <td style="white-space:nowrap;">
                <button class="btn btn-sm btn-secondary" data-edit-pr="${p.id}">Sửa</button>
                <button class="btn btn-sm ${p.status === "archived" ? "btn-success" : "btn-ghost"}" data-arch-pr="${p.id}">${p.status === "archived" ? "Khôi phục" : "Lưu trữ"}</button>
              </td>
            </tr>`
          )
          .join("")}</tbody>
      </table></div>`;

      root.querySelectorAll("[data-edit-pr]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = window.THP.api.get("practices", btn.dataset.editPr);
          if (!item) return;
          editId = item.id;
          document.getElementById("pr-title").value = item.title;
          document.getElementById("pr-sw").value = item.software;
          document.getElementById("pr-diff").value = item.difficulty;
          document.getElementById("pr-expected").value = item.expectedResult;
          document.getElementById("pr-steps").value = (item.steps || []).map((s) => `${s.tab}|${s.action}|${s.text}`).join("\n");
          document.getElementById("pr-submit-btn").textContent = "💾 Cập nhật bài thực hành";
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      });

      root.querySelectorAll("[data-arch-pr]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = window.THP.api.get("practices", btn.dataset.archPr);
          const next = item.status === "archived" ? "active" : "archived";
          window.THP.api.update("practices", item.id, { status: next });
          window.THP.api.logAction("ARCHIVE_PRACTICE", item.id, `Chuyển trạng thái sang ${next}`);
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

      const parsedSteps = stepsEl.value
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line, i) => {
          const parts = line.split("|");
          return { id: i + 1, tab: (parts[0] || "Home").trim(), action: (parts[1] || "bold").trim(), text: (parts[2] || line).trim() };
        });

      const payload = {
        chapterId: "ch-2",
        software: document.getElementById("pr-sw").value,
        difficulty: document.getElementById("pr-diff").value,
        duration: "15 phút",
        title: titleEl.value.trim(),
        description: expEl.value.trim(),
        expectedResult: expEl.value.trim(),
        status: "active",
        steps: parsedSteps.length ? parsedSteps : [{ id: 1, tab: "Home", action: "bold", text: "Thực hiện thao tác cơ bản trên tab Home." }],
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
      render();
    });

    swFilter?.addEventListener("change", render);
    attachStateControls("teacher-practice-table", render);
    render();
  };

  window.THP.pages["teacher-lesson-manage"] = function () {
    const form = document.getElementById("lesson-form");
    const root = document.getElementById("teacher-lesson-list");
    let editId = null;

    const render = () => {
      const list = window.THP.api.list("lessons");
      root.innerHTML = `<div class="table-wrap"><table class="data-table">
        <thead><tr><th>Bài giảng</th><th>Phần mềm</th><th>Thời lượng</th><th>Trạng thái</th><th>Hành động</th></tr></thead>
        <tbody>${list
          .map(
            (l) => `<tr>
              <td><strong>${escapeHtml(l.title)}</strong><div class="text-muted" style="font-size:0.78rem;">${escapeHtml(l.summary)}</div></td>
              <td>${softwareBadge(l.software)}</td>
              <td>${escapeHtml(l.duration)}</td>
              <td>${statusBadge(l.status)}</td>
              <td style="white-space:nowrap;">
                <button class="btn btn-sm btn-secondary" data-edit-ls="${l.id}">Sửa</button>
                <button class="btn btn-sm btn-outline" data-pub-ls="${l.id}">${l.status === "published" ? "Chuyển chờ" : "Xuất bản"}</button>
              </td>
            </tr>`
          )
          .join("")}</tbody>
      </table></div>`;

      root.querySelectorAll("[data-edit-ls]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = window.THP.api.get("lessons", btn.dataset.editLs);
          editId = item.id;
          document.getElementById("ls-title").value = item.title;
          document.getElementById("ls-sw").value = item.software;
          document.getElementById("ls-duration").value = item.duration;
          document.getElementById("ls-status").value = item.status;
          document.getElementById("ls-summary").value = item.summary;
          document.getElementById("ls-content").value = item.content;
        });
      });

      root.querySelectorAll("[data-pub-ls]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = window.THP.api.get("lessons", btn.dataset.pubLs);
          const next = item.status === "published" ? "pending" : "published";
          window.THP.api.update("lessons", item.id, { status: next });
          toast(`Đã cập nhật trạng thái bài giảng thành "${next}".`, "success");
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
      const payload = {
        chapterId: "ch-2",
        software: document.getElementById("ls-sw").value,
        title: titleEl.value.trim(),
        duration: document.getElementById("ls-duration").value.trim() || "20 phút",
        author: window.THP.auth.getCurrentUser().name,
        status: document.getElementById("ls-status").value,
        summary: document.getElementById("ls-summary").value.trim(),
        content: document.getElementById("ls-content").value.trim(),
        spotlightSteps: [
          { menu: "Home → Định dạng", keys: ["Ctrl", "B"], desc: "Áp dụng thao tác trọng tâm của bài giảng." },
          { menu: "Insert → Đối tượng", keys: ["Alt", "N"], desc: "Chèn bảng, ảnh hoặc sơ đồ minh họa." },
        ],
      };
      if (editId) {
        window.THP.api.update("lessons", editId, payload);
        toast("✓ Đã cập nhật bài giảng!", "success");
        editId = null;
      } else {
        window.THP.api.create("lessons", payload);
        toast("✓ Đã lưu bài giảng mới!", "success");
      }
      form.reset();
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
      const list = window.THP.api.list("submissions").filter((s) => st === "ALL" || s.status === st);
      if (!list.length) {
        root.innerHTML = window.THP.ui.renderStatePlaceholder("empty");
        return;
      }
      root.innerHTML = list
        .map(
          (s) => `<article class="card mb-2">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:0.75rem;">
              <div>
                <div style="display:flex;gap:0.45rem;align-items:center;margin-bottom:0.35rem;">
                  ${softwareBadge(s.software)}
                  ${statusBadge(s.status)}
                  <span class="text-muted" style="font-size:0.8rem;">Nộp ngày ${formatDate(s.createdAt)}</span>
                </div>
                <h3>${escapeHtml(s.studentName)} — ${escapeHtml(s.practiceTitle)}</h3>
                <p style="font-size:0.86rem;">Hoàn thành: <strong>${s.completedSteps}/${s.totalSteps} bước</strong> · Ghi chú SV: <em>"${escapeHtml(s.note)}"</em></p>
              </div>
              <div style="min-width:280px;flex:0 1 340px;">
                <div style="display:flex;gap:0.5rem;margin-bottom:0.5rem;">
                  <input type="number" min="0" max="10" step="0.5" class="form-control" id="score-${s.id}" value="${s.score ?? 8.5}" placeholder="Điểm (0-10)" aria-label="Điểm số" />
                  <select class="form-select" id="st-${s.id}" aria-label="Trạng thái chấm">
                    <option value="graded" ${s.status === "graded" ? "selected" : ""}>✓ Đạt / Hoàn thành</option>
                    <option value="rejected" ${s.status === "rejected" ? "selected" : ""}>✕ Từ chối (Nộp lại)</option>
                    <option value="pending" ${s.status === "pending" ? "selected" : ""}>⏳ Giữ chờ chấm</option>
                  </select>
                </div>
                <textarea class="form-textarea" rows="2" id="fb-${s.id}" placeholder="Nhận xét chi tiết cho sinh viên...">${escapeHtml(s.teacherFeedback || "")}</textarea>
                <button class="btn btn-sm btn-primary mt-1" data-save-grade="${s.id}" style="width:100%;">💾 Lưu kết quả chấm</button>
              </div>
            </div>
          </article>`
        )
        .join("");

      root.querySelectorAll("[data-save-grade]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.saveGrade;
          const score = Number(document.getElementById(`score-${id}`).value);
          const status = document.getElementById(`st-${id}`).value;
          const fb = document.getElementById(`fb-${id}`).value.trim();
          if (Number.isNaN(score) || score < 0 || score > 10) {
            toast("Điểm phải nằm trong khoảng 0 đến 10!", "danger");
            return;
          }
          if (status === "rejected" && fb.length < 5) {
            toast("Khi từ chối bài nộp, vui lòng ghi rõ nhận xét lý do (>= 5 ký tự).", "warning");
            return;
          }
          window.THP.api.update("submissions", id, { score, status, teacherFeedback: fb || "Đã chấm đạt yêu cầu." });
          window.THP.api.logAction("GRADE_SUBMISSION", id, `Chấm ${score}/10 (${status})`);
          toast(`✓ Đã lưu điểm ${score}/10 và gửi phản hồi cho sinh viên!`, "success");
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
    const attempts = window.THP.api.list("quizAttempts");
    const subs = window.THP.api.list("submissions");
    const topics = ["Word", "Excel", "PowerPoint", "Windows", "Security", "Algorithm"];
    const scores = topics.map((sw) => {
      const vals = [
        ...attempts.filter((a) => a.software === sw).map((a) => Number(a.score)),
        ...subs.filter((s) => s.software === sw && s.score !== null).map((s) => Number(s.score)),
      ];
      const avg = vals.length ? +(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) : 6.5;
      return { sw, avg };
    });

    if (chartEl) {
      chartEl.innerHTML = `<div class="bar-chart">${scores
        .map(
          (row) => `<div class="bar-row">
            <div>${softwareBadge(row.sw)}</div>
            <div class="progress" style="height:16px;"><div class="progress-bar" style="width:${row.avg * 10}%;background:${row.avg < 6 ? "var(--danger-500)" : row.avg < 8 ? "var(--warning-500)" : "var(--success-500)"};"></div></div>
            <strong>${row.avg}/10</strong>
          </div>`
        )
        .join("")}</div>`;
    }
  };

  window.THP.pages["teacher-quiz-manage"] = function () {
    const form = document.getElementById("quiz-manage-form");
    const root = document.getElementById("quiz-manage-list");
    const render = () => {
      const list = window.THP.api.list("quizzes");
      root.innerHTML = `<div class="table-wrap"><table class="data-table">
        <thead><tr><th>Câu hỏi</th><th>Phần mềm</th><th>Đáp án đúng</th><th>Trạng thái</th><th>Hành động</th></tr></thead>
        <tbody>${list
          .map(
            (q) => `<tr>
              <td style="max-width:360px;"><strong>${escapeHtml(q.question)}</strong><div class="text-muted" style="font-size:0.78rem;">💡 ${escapeHtml(q.explanation)}</div></td>
              <td>${softwareBadge(q.software)}</td>
              <td><span class="badge badge-success">${String.fromCharCode(65 + q.correctIndex)}</span></td>
              <td>${statusBadge(q.status)}</td>
              <td><button class="btn btn-sm btn-ghost" data-arch-q="${q.id}">${q.status === "archived" ? "Mở lại" : "Lưu trữ"}</button></td>
            </tr>`
          )
          .join("")}</tbody>
      </table></div>`;
      root.querySelectorAll("[data-arch-q]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = window.THP.api.get("quizzes", btn.dataset.archQ);
          window.THP.api.update("quizzes", item.id, { status: item.status === "archived" ? "active" : "archived" });
          render();
        });
      });
    };
    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const qText = document.getElementById("qm-question").value.trim();
      if (qText.length < 8) {
        toast("Câu hỏi cần ít nhất 8 ký tự.", "warning");
        return;
      }
      window.THP.api.create("quizzes", {
        chapterId: "ch-2",
        software: document.getElementById("qm-sw").value,
        question: qText,
        options: [
          document.getElementById("qm-a").value.trim(),
          document.getElementById("qm-b").value.trim(),
          document.getElementById("qm-c").value.trim(),
          document.getElementById("qm-d").value.trim(),
        ],
        correctIndex: Number(document.getElementById("qm-correct").value),
        explanation: document.getElementById("qm-explain").value.trim(),
        status: "active",
      });
      form.reset();
      toast("✓ Đã thêm câu hỏi mới vào ngân hàng đề!", "success");
      render();
    });
    render();
  };

  window.THP.pages["teacher-class-management"] = function () {
    const root = document.getElementById("class-mgmt-root");
    const classes = safeList("classes");
    const students = safeList("users").filter((u) => u.role === "student");
    if (root) {
      root.innerHTML = `
        <div class="grid grid-3 mb-3">
          ${classes
            .map(
              (c) => `<div class="card card-hover">
                <div style="display:flex;justify-content:space-between;"><span class="badge badge-primary">${escapeHtml(c.code)}</span>${statusBadge(c.status)}</div>
                <h3 class="mt-1">${escapeHtml(c.name)}</h3>
                <p style="font-size:0.84rem;">${escapeHtml(c.schedule)}</p>
                <div style="font-size:0.84rem;margin-bottom:0.4rem;">Sĩ số: <strong>${c.studentCount}</strong> · Tiến độ TB: <strong>${c.avgProgress}%</strong></div>
                <div class="progress"><div class="progress-bar" style="width:${c.avgProgress}%"></div></div>
              </div>`
            )
            .join("")}
        </div>
        <div class="card">
          <div class="card-header"><h3 style="margin:0;">Danh sách sinh viên tiêu biểu</h3></div>
          <div class="table-wrap"><table class="data-table">
            <thead><tr><th>MSSV</th><th>Họ tên</th><th>Email</th><th>Lớp</th><th>Trạng thái</th></tr></thead>
            <tbody>${students
              .map(
                (s) => `<tr><td class="mono">${escapeHtml(s.studentCode)}</td><td><strong>${escapeHtml(s.name)}</strong></td><td>${escapeHtml(s.email)}</td><td>${escapeHtml(s.className)}</td><td>${statusBadge(s.status)}</td></tr>`
              )
              .join("")}</tbody>
          </table></div>
        </div>`;
    }
  };

  window.THP.pages["teacher-announcements"] = function () {
    const form = document.getElementById("ann-form");
    const root = document.getElementById("ann-list");
    const render = () => {
      const list = safeList("announcements");
      root.innerHTML = list
        .map(
          (a) => `<article class="card mb-2">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.35rem;">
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
        toast("Vui lòng nhập tiêu đề và nội dung thông báo.", "warning");
        return;
      }
      window.THP.api.create("announcements", {
        className: document.getElementById("ann-class").value,
        author: window.THP.auth.getCurrentUser().name,
        title,
        content,
        pinned: document.getElementById("ann-pin").checked,
      });
      form.reset();
      toast("📢 Đã đăng thông báo tới lớp học!", "success");
      render();
    });
    render();
  };
})();
