/**
 * Controllers for Admin Pages (Quản trị viên)
 */
(function () {
  window.THP = window.THP || {};
  window.THP.pages = window.THP.pages || {};

  const { escapeHtml, softwareBadge, statusBadge, formatDate, toast, setFieldError, attachStateControls } = window.THP.ui;

  // Trang Khách lưu góp ý riêng. Mock API của nhóm chỉ có 8 bảng gốc.
  const feedbackKey = "tinhocportal_topic_feedbacks_v1";
  function readFeedbacks() {
    const raw = localStorage.getItem(feedbackKey);
    const list = raw === null ? (window.THP.api.getAllData().feedbacks ?? []) : JSON.parse(raw);
    if (!Array.isArray(list) || list.some(f => !f || f.id == null)) {
      throw new Error("Dữ liệu góp ý không hợp lệ.");
    }
    return list;
  }

  function record(action, target, detail) {
    try {
      window.THP.api.logAction(action, target, detail);
    } catch {
      toast("Đã lưu thay đổi nhưng chưa ghi được nhật ký.", "warning");
    }
  }

  function isSelf(user) {
    return String(user.id) === String(window.THP.auth.getCurrentUser().id);
  }

  window.THP.pages["admin-dashboard"] = function () {
    const users = window.THP.api.list("users");
    const chapters = window.THP.api.list("chapters");
    const practices = window.THP.api.list("practices");
    let pending = "—";
    try {
      pending = readFeedbacks().filter(f => (f.status || "pending") === "pending").length;
    } catch {
      toast("Không đọc được góp ý. Các thống kê còn lại vẫn có thể xem.", "warning");
    }
    const logs = window.THP.api.list("auditLogs");

    const kpiEl = document.getElementById("admin-kpis");
    if (kpiEl) {
      kpiEl.innerHTML = `
        <div class="card stat-card"><div><div class="stat-label">Tổng tài khoản</div><div class="stat-value">${users.length}</div><div class="text-muted" style="font-size:0.8rem;">${users.filter((u) => u.status === "disabled").length} tài khoản vô hiệu hóa</div></div><div class="stat-icon">👤</div></div>
        <div class="card stat-card"><div><div class="stat-label">Chương học &amp; Phần mềm</div><div class="stat-value">${chapters.length} / ${window.THP.api.list("softwareTitles").length}</div><div class="text-muted" style="font-size:0.8rem;">Chuẩn đề cương CSE122</div></div><div class="stat-icon">⚙️</div></div>
        <div class="card stat-card"><div><div class="stat-label">Bài thực hành mô phỏng</div><div class="stat-value">${practices.length}</div><div class="text-muted" style="font-size:0.8rem;">${practices.filter((p) => p.status === "archived").length} đã lưu trữ</div></div><div class="stat-icon">🖥️</div></div>
        <div class="card stat-card"><div><div class="stat-label">Góp ý chủ đề chờ duyệt</div><div class="stat-value text-warning">${pending}</div><div class="text-muted" style="font-size:0.8rem;">Đề xuất từ trang Khách</div></div><div class="stat-icon">📬</div></div>
      `;
    }

    const logEl = document.getElementById("admin-recent-logs");
    const showLogs = document.getElementById("admin-show-logs");
    if (logEl) {
      logs.sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0));
      if (!logs.length) {
        logEl.textContent = "Chưa có hoạt động nào.";
        return;
      }
      logEl.innerHTML = `<div class="table-wrap" tabindex="0"><table class="data-table">
        <thead><tr><th>Thời gian</th><th>Người thực hiện</th><th>Hành động</th><th>Chi tiết</th></tr></thead>
        <tbody>${logs
          .map(
            (l, i) => `<tr${i >= 6 ? " hidden" : ""}><td>${escapeHtml(formatDate(l.createdAt))}</td><td><strong>${escapeHtml(l.actor)}</strong></td><td><span class="badge badge-primary">${escapeHtml(l.action)}</span></td><td>${escapeHtml([l.target, l.detail].filter(Boolean).join(" · "))}</td></tr>`
          )
          .join("")}</tbody>
      </table></div>`;
      if (showLogs && logs.length > 6) {
        showLogs.hidden = false;
        showLogs.onclick = () => {
          const expand = showLogs.getAttribute("aria-expanded") !== "true";
          logEl.querySelectorAll("tbody tr").forEach((row, i) => {
            row.hidden = !expand && i >= 6;
          });
          showLogs.setAttribute("aria-expanded", String(expand));
          showLogs.textContent = expand ? "Thu gọn" : "Xem toàn bộ nhật ký";
        };
      }
    }
  };

  window.THP.pages["admin-user-management"] = function () {
    const form = document.getElementById("admin-user-form");
    const roleFilter = document.getElementById("au-role-filter");
    const searchEl = document.getElementById("au-search");
    const root = document.getElementById("admin-users-root");
    let editId = null;
    const cancel = document.getElementById("au-cancel");
    const roleEl = document.getElementById("au-role");
    const password = document.getElementById("au-password");

    function resetUserForm() {
      form.reset();
      editId = null;
      roleEl.disabled = false;
      password.disabled = false;
      document.getElementById("au-password-group").hidden = false;
      cancel.hidden = true;
      document.getElementById("au-submit").textContent = "➕ Thêm người dùng";
      for (const id of ["au-name", "au-email", "au-password"]) {
        setFieldError(document.getElementById(id), "");
      }
    }
    cancel.addEventListener("click", resetUserForm);

    const render = () => {
      const rf = roleFilter?.value || "ALL";
      const q = (searchEl?.value || "").trim().toLowerCase();
      const list = window.THP.api.list("users").filter((u) => {
        return (rf === "ALL" || u.role === rf) && (!q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
      });
      if (!list.length) {
        root.textContent = "Không có tài khoản phù hợp với bộ lọc.";
        return;
      }
      root.innerHTML = `<div class="table-wrap" tabindex="0"><table class="data-table">
        <thead><tr><th>Người dùng</th><th>Mã số / Lớp</th><th>Vai trò</th><th>Trạng thái</th><th>Hành động</th></tr></thead>
        <tbody>${list
          .map(
            (u) => `<tr>
              <td><strong>${escapeHtml(u.name)}</strong><div class="text-muted" style="font-size:0.78rem;">${escapeHtml(u.email)}</div></td>
              <td><span class="mono">${escapeHtml(u.studentCode || "—")}</span> · ${escapeHtml(u.className || "—")}</td>
              <td><span class="badge badge-primary">${escapeHtml(window.THP.auth.ROLE_LABELS[u.role] || u.role)}</span></td>
              <td>${statusBadge(u.status)}</td>
              <td>
                <button class="btn btn-sm btn-secondary" data-edit-u="${escapeHtml(u.id)}">Sửa</button>
                <button class="btn btn-sm ${u.status === "disabled" ? "btn-success" : "btn-danger"}" data-toggle-u="${escapeHtml(u.id)}" ${isSelf(u) ? 'disabled title="Không thể tự khóa tài khoản"' : ""}>
                  ${u.status === "disabled" ? "Kích hoạt" : "Vô hiệu hóa"}
                </button>
              </td>
            </tr>`
          )
          .join("")}</tbody>
      </table></div>`;

      root.querySelectorAll("[data-edit-u]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const u = window.THP.api.get("users", btn.dataset.editU);
          if (!u) return;
          resetUserForm();
          editId = u.id;
          roleEl.disabled = isSelf(u);
          password.disabled = true;
          document.getElementById("au-password-group").hidden = true;
          cancel.hidden = false;
          document.getElementById("au-name").focus();
          document.getElementById("au-name").value = u.name;
          document.getElementById("au-email").value = u.email;
          document.getElementById("au-role").value = u.role;
          document.getElementById("au-code").value = u.studentCode || "";
          document.getElementById("au-class").value = u.className || "";
          document.getElementById("au-submit").textContent = "💾 Cập nhật tài khoản";
        });
      });

      root.querySelectorAll("[data-toggle-u]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const u = window.THP.api.get("users", btn.dataset.toggleU);
          if (!u || isSelf(u)) return;
          const next = u.status === "disabled" ? "active" : "disabled";
          window.THP.api.update("users", u.id, { status: next });
          record(next === "disabled" ? "DISABLE_USER" : "ENABLE_USER", u.email, `Cập nhật trạng thái thành ${next}`);
          toast(next === "disabled" ? `⊘ Đã vô hiệu hóa tài khoản ${u.name}.` : `✓ Đã kích hoạt lại tài khoản ${u.name}.`, "info");
          render();
        });
      });
    };

    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameEl = document.getElementById("au-name");
      const emailEl = document.getElementById("au-email");
      let ok = true;
      setFieldError(nameEl, nameEl.value.trim().length < 2 ? "Nhập họ tên hợp lệ." : "");
      if (nameEl.value.trim().length < 2) ok = false;
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value.trim());
      setFieldError(emailEl, emailOk ? "" : "Email không hợp lệ.");
      if (!emailOk) ok = false;
      const email = emailEl.value.trim().toLowerCase();
      const duplicate = window.THP.api.list("users").some(u =>
        (editId === null || String(u.id) !== String(editId)) &&
        u.email.trim().toLowerCase() === email
      );
      if (emailOk && duplicate) {
        setFieldError(emailEl, "Email này đã được sử dụng.");
        ok = false;
      }
      const shortPassword = editId === null && password.value.trim().length < 6;
      setFieldError(password, shortPassword ? "Mật khẩu cần ít nhất 6 ký tự." : "");
      if (!ok || shortPassword) return;
      if (!["admin", "teacher", "student"].includes(roleEl.value)) return;
      if (editId !== null && isSelf({ id: editId }) && roleEl.value !== "admin") {
        return toast("Không thể tự hạ quyền quản trị.", "warning");
      }

      const payload = {
        name: nameEl.value.trim(),
        email,
        role: document.getElementById("au-role").value,
        studentCode: document.getElementById("au-code").value.trim(),
        className: document.getElementById("au-class").value.trim(),
      };
      if (editId !== null) {
        if (!window.THP.api.update("users", editId, payload)) {
          return toast("Không tìm thấy tài khoản cần sửa.", "warning");
        }
        record("UPDATE_USER", email, "Cập nhật thông tin tài khoản");
        toast("✓ Đã cập nhật thông tin tài khoản!", "success");
      } else {
        window.THP.api.create("users", Object.assign(payload, { status: "active", avatar: payload.name.slice(0, 2).toUpperCase(), password: password.value, bio: "" }));
        record("CREATE_USER", email, "Thêm người dùng");
        toast("✓ Đã thêm tài khoản người dùng mới!", "success");
      }
      resetUserForm();
      roleFilter.value = "ALL";
      searchEl.value = "";
      render();
    });

    roleFilter?.addEventListener("change", render);
    searchEl?.addEventListener("input", render);
    attachStateControls("admin-users-root", render);
    render();
  };

  window.THP.pages["admin-curriculum-config"] = function () {
    const chForm = document.getElementById("chapter-form");
    const swForm = document.getElementById("software-form");
    const chRoot = document.getElementById("curriculum-chapters-root");
    const swRoot = document.getElementById("curriculum-software-root");

    let editChapterId = null;
    let editSoftwareId = null;
    const byId = id => document.getElementById(id);
    const swSelect = byId("ch-sw");
    const codeOf = item => String(item.code || item.id).trim().toUpperCase();
    const hasCode = (rows, code, id) => rows.some(item =>
      (id === null || String(item.id) !== String(id)) && codeOf(item) === code.toUpperCase()
    );

    // Chương cũ có thể chỉ lưu mã liên kết ở bảng bài thực hành.
    function softwareIdOf(chapter) {
      if (chapter.softwareTitleId != null) return String(chapter.softwareTitleId);
      if (chapter.software) {
        const item = window.THP.api.list("softwareTitles").find(s =>
          s.name === chapter.software || s.code === chapter.software);
        return String(item?.id ?? chapter.software);
      }
      if (Object.hasOwn(chapter, "softwareTitleId")) return "";
      const practice = window.THP.api.list("practices").find(p =>
        String(p.chapterId) === String(chapter.id) && p.softwareTitleId != null);
      return String(practice?.softwareTitleId ?? "");
    }

    function fillSoftware(selected = swSelect.value) {
      const list = window.THP.api.list("softwareTitles");
      swSelect.replaceChildren(new Option("Chưa chọn", ""));
      for (const item of list) {
        const archived = item.status === "archived";
        if (!archived || (editChapterId !== null && String(item.id) === selected)) {
          swSelect.add(new Option(item.name + (archived ? " (đã lưu trữ)" : ""), item.id));
        }
      }
      if (selected && !list.some(item => String(item.id) === selected)) {
        swSelect.add(new Option(selected + " (dữ liệu cũ)", selected));
      }
      swSelect.value = selected;
      if (!swSelect.value) swSelect.value = "";
    }

    function clearChapter() {
      editChapterId = null;
      chForm.reset();
      fillSoftware("");
      byId("ch-heading").textContent = "➕ Thêm chương học mới";
      byId("ch-submit").textContent = "Lưu chương học";
      byId("ch-cancel").hidden = true;
    }
    function clearSoftware() {
      editSoftwareId = null;
      swForm.reset();
      byId("sw-heading").textContent = "🧩 Thêm danh mục phần mềm";
      byId("sw-submit").textContent = "Thêm phần mềm";
      byId("sw-cancel").hidden = true;
    }
    byId("ch-cancel").addEventListener("click", clearChapter);
    byId("sw-cancel").addEventListener("click", clearSoftware);

    const renderChapters = () => {
      const list = window.THP.api.list("chapters").sort((a,b) => a.order - b.order);
      if (!list.length) {
        chRoot.textContent = "Chưa có chương học.";
        return;
      }
      const names = new Map(window.THP.api.list("softwareTitles").map(s => [String(s.id), s.name]));
      chRoot.innerHTML = `<div class="table-wrap" tabindex="0"><table class="data-table">
        <thead><tr><th>Mã</th><th>Tên chương</th><th>Phần mềm</th><th>Giờ</th><th>Trạng thái</th><th>Hành động</th></tr></thead>
        <tbody>${list
          .map(
            (c) => `<tr>
              <td class="mono">${escapeHtml(codeOf(c))}</td>
              <td><strong>${escapeHtml(c.title)}</strong></td>
              <td>${softwareBadge(names.get(softwareIdOf(c)) || c.software || "—")}</td>
              <td>${Number(c.estimatedHours) > 0 ? Number(c.estimatedHours) + "h" : "—"}</td>
              <td>${statusBadge(c.status || "active")}</td>
              <td><button type="button" class="btn btn-sm btn-secondary" data-edit-ch="${escapeHtml(c.id)}">Sửa</button>
                <button class="btn btn-sm btn-ghost" data-arch-ch="${escapeHtml(c.id)}">${c.status === "archived" ? "Khôi phục" : "Lưu trữ"}</button></td>
            </tr>`
          )
          .join("")}</tbody>
      </table></div>`;
      chRoot.querySelectorAll("[data-edit-ch]").forEach(btn => {
        btn.addEventListener("click", () => {
          const item = window.THP.api.get("chapters", btn.dataset.editCh);
          if (!item) return renderChapters();
          editChapterId = item.id;
          byId("ch-code").value = codeOf(item);
          byId("ch-title").value = item.title;
          byId("ch-hours").value = item.estimatedHours ?? "";
          byId("ch-desc").value = item.description || "";
          fillSoftware(softwareIdOf(item));
          byId("ch-heading").textContent = "Sửa chương học";
          byId("ch-submit").textContent = "Lưu thay đổi";
          byId("ch-cancel").hidden = false;
          byId("ch-code").focus();
        });
      });
      chRoot.querySelectorAll("[data-arch-ch]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = window.THP.api.get("chapters", btn.dataset.archCh);
          if (!item) return renderChapters();
          const next = toggleArchive("chapters", item);
          if (editChapterId === item.id) clearChapter();
          record("UPDATE_CURRICULUM", codeOf(item), `Chuyển trạng thái sang ${next}`);
          toast(`Đã cập nhật trạng thái chương ${codeOf(item)}.`, "info");
          renderChapters();
        });
      });
    };

    function toggleArchive(table, item) {
      const archived = item.status === "archived";
      const status = archived ? item.previousStatus || "active" : "archived";
      window.THP.api.update(table, item.id, {
        status, previousStatus: archived ? null : item.status || "active"
      });
      return status;
    }

    const renderSoftware = () => {
      const list = window.THP.api.list("softwareTitles");
      if (!list.length) {
        swRoot.textContent = "Chưa có phần mềm.";
        return;
      }
      swRoot.innerHTML = `<div class="grid grid-3">${list
        .map(
          (s) => `<div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem;">
              ${softwareBadge(s.code || s.name)}
              ${statusBadge(s.status || "active")}
            </div>
            <h3>${escapeHtml(s.name)}</h3>
            <p style="font-size:0.84rem;">${escapeHtml(s.description)}</p>
            <button type="button" class="btn btn-sm btn-secondary" data-edit-sw="${escapeHtml(s.id)}">Sửa</button>
            <button class="btn btn-sm btn-secondary" data-arch-sw="${escapeHtml(s.id)}">${s.status === "archived" ? "Khôi phục" : "Lưu trữ danh mục"}</button>
          </div>`
        )
        .join("")}</div>`;
      swRoot.querySelectorAll("[data-edit-sw]").forEach(btn => {
        btn.addEventListener("click", () => {
          const item = window.THP.api.get("softwareTitles", btn.dataset.editSw);
          if (!item) return renderSoftware();
          editSoftwareId = item.id;
          byId("sw-code").value = item.code || String(item.id).toUpperCase();
          byId("sw-name").value = item.name;
          byId("sw-desc").value = item.description || "";
          byId("sw-heading").textContent = "Sửa danh mục phần mềm";
          byId("sw-submit").textContent = "Lưu thay đổi";
          byId("sw-cancel").hidden = false;
          byId("sw-code").focus();
        });
      });
      swRoot.querySelectorAll("[data-arch-sw]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = window.THP.api.get("softwareTitles", btn.dataset.archSw);
          if (!item) return renderSoftware();
          const next = toggleArchive("softwareTitles", item);
          record("UPDATE_SOFTWARE", item.name, "Chuyển trạng thái sang " + next);
          if (editSoftwareId === item.id) clearSoftware();
          fillSoftware();
          renderSoftware();
        });
      });
    };

    chForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = document.getElementById("ch-title").value.trim();
      const code = document.getElementById("ch-code").value.trim().toUpperCase();
      if (title.length < 4 || code.length < 2) {
        toast("Vui lòng nhập mã chương và tên chương hợp lệ.", "warning");
        return;
      }
      const chapters = window.THP.api.list("chapters");
      if (hasCode(chapters, code, editChapterId)) {
        return toast("Mã chương đã tồn tại.", "warning");
      }
      const hours = byId("ch-hours").value;
      if (hours && (!Number.isInteger(Number(hours)) || Number(hours) < 1)) {
        return toast("Số giờ phải là số nguyên dương.", "warning");
      }
      const sw = swSelect.value ? window.THP.api.get("softwareTitles", swSelect.value) : null;
      if (sw?.status === "archived") {
        const old = editChapterId === null ? null : window.THP.api.get("chapters", editChapterId);
        if (!old || softwareIdOf(old) !== swSelect.value) {
          return toast("Hãy chọn phần mềm đang hoạt động.", "warning");
        }
      }
      const payload = {
        code,
        title,
        softwareTitleId: sw?.id ?? null,
        software: sw?.name || swSelect.value,
        description: document.getElementById("ch-desc").value.trim(),
        estimatedHours: hours ? Number(hours) : null,
      };
      if (editChapterId !== null) {
        if (!window.THP.api.update("chapters", editChapterId, payload)) {
          return toast("Không tìm thấy chương học.", "warning");
        }
        toast("✓ Đã sửa chương học!", "success");
        record("UPDATE_CURRICULUM", code, title);
      } else {
        const order = Math.max(0, ...chapters.map(c => Number(c.order) || 0)) + 1;
        window.THP.api.create("chapters", { ...payload, order, progress: 0, status: "active" });
        toast("✓ Đã thêm chương học mới vào đề cương!", "success");
        record("CREATE_CHAPTER", code, title);
      }
      clearChapter();
      renderChapters();
    });

    swForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("sw-name").value.trim();
      const code = document.getElementById("sw-code").value.trim();
      if (name.length < 3 || code.length < 2) {
        toast("Vui lòng nhập tên và mã phần mềm.", "warning");
        return;
      }
      const list = window.THP.api.list("softwareTitles");
      if (hasCode(list, code, editSoftwareId)) return toast("Mã phần mềm đã tồn tại.", "warning");
      if (list.some(s => s.id !== editSoftwareId && s.name.trim().toLowerCase() === name.toLowerCase())) {
        return toast("Tên phần mềm đã tồn tại.", "warning");
      }
      const payload = { code, name, description: document.getElementById("sw-desc").value.trim() };
      if (editSoftwareId !== null) {
        if (!window.THP.api.update("softwareTitles", editSoftwareId, payload)) {
          return toast("Không tìm thấy phần mềm.", "warning");
        }
        record("UPDATE_SOFTWARE", code, name);
        toast("✓ Đã sửa phần mềm!", "success");
      } else {
        window.THP.api.create("softwareTitles", {
          ...payload, category: "Ứng dụng phổ thông", badgeClass: "badge-primary",
          icon: code.slice(0, 2).toUpperCase(), status: "active",
        });
        record("CREATE_SOFTWARE", code, name);
        toast("✓ Đã thêm danh mục phần mềm mới!", "success");
      }
      clearSoftware();
      fillSoftware();
      renderChapters();
      renderSoftware();
    });

    fillSoftware("");
    attachStateControls("curriculum-chapters-root", renderChapters);
    renderChapters();
    renderSoftware();
  };

  window.THP.pages["admin-feedback-moderation"] = function () {
    const root = document.getElementById("mod-feedback-root");
    const render = () => {
      let list;
      try {
        list = readFeedbacks();
      } catch {
        root.textContent = "Không đọc được dữ liệu góp ý.";
        return;
      }
      if (!list.length) {
        root.textContent = "Chưa có góp ý.";
        return;
      }
      root.innerHTML = list
        .map(
          (f) => `<article class="card mb-2">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:1rem;">
              <div>
                <div style="display:flex;gap:0.45rem;margin-bottom:0.35rem;">${softwareBadge(f.software)} ${statusBadge(f.status)} <span class="badge badge-neutral">▲ ${Number(f.votes) || 0}</span></div>
                <h3>${escapeHtml(f.topic)}</h3>
                <p style="font-size:0.86rem;margin-bottom:0.25rem;">${escapeHtml(f.detail)}</p>
                <div class="text-muted" style="font-size:0.78rem;">Từ: ${escapeHtml(f.authorName || f.name)} (${escapeHtml(f.email)})</div>
              </div>
              <div style="display:flex;gap:0.45rem;">
                <button class="btn btn-sm btn-success" data-fb-st="${escapeHtml(f.id)}" data-val="approved">✓ Duyệt</button>
                <button class="btn btn-sm btn-danger" data-fb-st="${escapeHtml(f.id)}" data-val="rejected">✕ Từ chối</button>
              </div>
            </div>
          </article>`
        )
        .join("");
      root.querySelectorAll("[data-fb-st]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (localStorage.getItem(feedbackKey) === null) {
            window.THP.api.update("feedbacks", btn.dataset.fbSt, { status: btn.dataset.val });
          } else {
            const items = readFeedbacks();
            const item = items.find(f => String(f.id) === btn.dataset.fbSt);
            if (!item) return render();
            item.status = btn.dataset.val;
            localStorage.setItem(feedbackKey, JSON.stringify(items));
          }
          toast("Đã cập nhật trạng thái duyệt góp ý!", "success");
          render();
        });
      });
    };
    render();
  };

  window.THP.pages["admin-system-reports"] = function () {
    const root = document.getElementById("sys-report-stats");
    const db = window.THP.api.getAllData();
    const entities = ["users", "chapters", "lessons", "practices", "submissions", "quizzes", "softwareTitles", "quizAttempts"];
    if (root) {
      root.innerHTML = `<div class="grid grid-4">${entities
        .map(
          (e) => `<div class="card stat-card"><div><div class="stat-label mono">${e}</div><div class="stat-value">${(db[e] || []).length}</div><div class="text-muted" style="font-size:0.78rem;">bản ghi trong db.json</div></div><div class="stat-icon">🗄️</div></div>`
        )
        .join("")}</div>`;
    }
    document.getElementById("btn-export-json")?.addEventListener("click", () => {
      const blob = new Blob([window.THP.api.exportJson()], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "tinhocportal-db-export.json";
      a.click();
      URL.revokeObjectURL(url);
      toast("📥 Đã xuất tệp tinhocportal-db-export.json!", "success");
    });
  };

  window.THP.pages["admin-audit-logs"] = function () {
    const root = document.getElementById("audit-logs-root");
    const render = () => {
      const logs = window.THP.api.list("auditLogs");
      root.innerHTML = `<div class="table-wrap" tabindex="0"><table class="data-table">
        <thead><tr><th>Thời gian</th><th>Tác nhân</th><th>Hành động</th><th>Đối tượng</th><th>Chi tiết</th></tr></thead>
        <tbody>${logs
          .map(
            (l) => `<tr><td>${escapeHtml(formatDate(l.createdAt))}</td><td><strong>${escapeHtml(l.actor)}</strong></td><td><span class="badge badge-primary">${escapeHtml(l.action)}</span></td><td class="mono">${escapeHtml(l.target)}</td><td>${escapeHtml(l.detail)}</td></tr>`
          )
          .join("")}</tbody>
      </table></div>`;
    };
    document.getElementById("btn-reset-db")?.addEventListener("click", () => {
      window.THP.api.reset();
      toast("↻ Đã khôi phục toàn bộ dữ liệu gốc db.json!", "success");
      render();
    });
    render();
  };

  for (const name of ["admin-dashboard", "admin-user-management", "admin-curriculum-config",
    "admin-feedback-moderation", "admin-system-reports", "admin-audit-logs"]) {
    const init = window.THP.pages[name];
    window.THP.pages[name] = function () {
      const main = document.querySelector("main");
      function checkAdmin(event) {
        if (window.THP.auth.getCurrentUser().role === "admin") return true;
        event?.preventDefault();
        event?.stopImmediatePropagation();
        window.location.replace("403.html?required=admin");
        return false;
      }
      if (!checkAdmin()) return;
      main.addEventListener("submit", checkAdmin, true);
      main.addEventListener("click", checkAdmin, true);
      try {
        init();
      } catch (error) {
        console.error("Không tải được trang quản trị.", error);
        const message = document.createElement("p");
        message.setAttribute("role", "alert");
        message.textContent = "Không tải được dữ liệu quản trị. Hãy tải lại trang.";
        main.replaceChildren(message);
      }
    };
  }
})();