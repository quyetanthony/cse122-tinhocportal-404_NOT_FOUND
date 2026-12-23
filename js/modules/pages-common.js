/**
 * Controllers for Common, Auth, Profile, Settings, Notifications, Chat & Help Pages
 */
(function () {
  window.THP = window.THP || {};
  window.THP.pages = window.THP.pages || {};

  const { escapeHtml, statusBadge, formatDate, toast, setFieldError, applyTheme } = window.THP.ui;
  const safeList = (name) => {
    try {
      return window.THP.api.list(name) || [];
    } catch {
      return [];
    }
  };

  window.THP.pages["login"] = function () {
    const form = document.getElementById("login-form");
    document.querySelectorAll("[data-demo-login]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.getElementById("login-email").value = btn.dataset.demoLogin;
        document.getElementById("login-password").value = "Password123!";
      });
    });

    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const emailEl = document.getElementById("login-email");
      const passEl = document.getElementById("login-password");
      const errBox = document.getElementById("login-error");
      const res = window.THP.auth.login(emailEl.value, passEl.value);
      if (!res.ok) {
        errBox.textContent = res.error;
        errBox.classList.remove("hidden");
        return;
      }
      errBox.classList.add("hidden");
      toast(`Chào mừng ${res.user.name}!`, "success");
      setTimeout(() => (window.location.href = res.redirect), 350);
    });
  };

  window.THP.pages["register"] = function () {
    const form = document.getElementById("register-form");
    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameEl = document.getElementById("reg-name");
      const emailEl = document.getElementById("reg-email");
      const passEl = document.getElementById("reg-pass");
      const pass2El = document.getElementById("reg-pass2");
      let ok = true;
      setFieldError(nameEl, nameEl.value.trim().length < 2 ? "Nhập họ tên đầy đủ." : "");
      if (nameEl.value.trim().length < 2) ok = false;
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value.trim());
      setFieldError(emailEl, emailOk ? "" : "Email không hợp lệ.");
      if (!emailOk) ok = false;
      setFieldError(passEl, passEl.value.length < 6 ? "Mật khẩu tối thiểu 6 ký tự." : "");
      if (passEl.value.length < 6) ok = false;
      setFieldError(pass2El, pass2El.value !== passEl.value ? "Mật khẩu xác nhận không khớp." : "");
      if (pass2El.value !== passEl.value) ok = false;
      if (!ok) return;

      const res = window.THP.auth.register({
        name: nameEl.value,
        email: emailEl.value,
        password: passEl.value,
        role: document.getElementById("reg-role").value,
        studentCode: document.getElementById("reg-code").value,
        className: document.getElementById("reg-class").value,
      });
      if (!res.ok) {
        setFieldError(emailEl, res.error);
        return;
      }
      toast("✓ Đăng ký tài khoản thành công!", "success");
      window.location.href = res.redirect || "student-dashboard.html";
    });
  };

  window.THP.pages["forgot-password"] = function () {
    document.getElementById("forgot-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const emailEl = document.getElementById("fp-email");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value.trim())) {
        setFieldError(emailEl, "Vui lòng nhập email trường hoặc email cá nhân hợp lệ.");
        return;
      }
      toast("✓ Đã ghi nhận yêu cầu khôi phục mật khẩu (chế độ demo).", "success");
    });
  };

  window.THP.pages["verify-reset"] = function () {
    document.getElementById("verify-reset-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const otpEl = document.getElementById("vr-otp");
      if (!/^\d{6}$/.test(otpEl.value.trim())) {
        setFieldError(otpEl, "Mã OTP gồm đúng 6 chữ số (demo: 123456).");
        return;
      }
      toast("✓ Mã OTP hợp lệ (chế độ demo).", "success");
    });
  };

  window.THP.pages["reset-password"] = function () {
    document.getElementById("reset-pass-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const p1 = document.getElementById("rp-pass");
      const p2 = document.getElementById("rp-pass2");
      if (p1.value.length < 6) {
        setFieldError(p1, "Mật khẩu mới tối thiểu 6 ký tự.");
        return;
      }
      if (p1.value !== p2.value) {
        setFieldError(p2, "Mật khẩu nhập lại không khớp.");
        return;
      }
      toast("✓ Đã cập nhật mật khẩu mới (chế độ demo).", "success");
      window.location.href = "login.html";
    });
  };

  window.THP.pages["profile"] = function () {
    const user = window.THP.auth.getCurrentUser();
    const form = document.getElementById("profile-form");
    if (document.getElementById("pf-name")) {
      document.getElementById("pf-name").value = user.name || "";
      document.getElementById("pf-email").value = user.email || "";
      document.getElementById("pf-code").value = user.studentCode || "";
      document.getElementById("pf-class").value = user.className || "";
      document.getElementById("pf-bio").value = user.bio || "";
    }
    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      if (user.id !== "guest") {
        window.THP.api.update("users", user.id, {
          name: document.getElementById("pf-name").value.trim(),
          className: document.getElementById("pf-class").value.trim(),
          bio: document.getElementById("pf-bio").value.trim(),
        });
      }
      toast("✓ Đã lưu cập nhật hồ sơ cá nhân!", "success");
    });
  };

  window.THP.pages["settings"] = function () {
    const cfg = window.THP.api.getConfig();
    const themeSel = document.getElementById("set-theme");
    const apiSel = document.getElementById("set-api-mode");
    const apiUrl = document.getElementById("set-api-url");
    const guardChk = document.getElementById("set-role-guard");
    if (themeSel) themeSel.value = cfg.theme;
    if (apiSel) apiSel.value = cfg.apiMode;
    if (apiUrl) apiUrl.value = cfg.apiBaseUrl;
    if (guardChk) guardChk.checked = Boolean(cfg.strictRoleGuard);

    document.getElementById("settings-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      applyTheme(themeSel.value);
      window.THP.api.setConfig({
        apiMode: apiSel.value,
        apiBaseUrl: apiUrl.value.trim() || "http://localhost:3001",
        strictRoleGuard: guardChk.checked,
      });
      toast("✓ Đã lưu cấu hình hệ thống!", "success");
    });

    document.getElementById("set-reset-db")?.addEventListener("click", () => {
      window.THP.api.reset();
      toast("↻ Đã khôi phục dữ liệu mẫu ban đầu (db.json)!", "info");
    });
  };

  const NOTIF_STORAGE_KEY = "tinhocportal_notifications_v1";

  function buildDefaultNotifications() {
    const subs = safeList("submissions");
    const pendingCount = subs.filter((s) => s.status === "pending").length;
    return [
      {
        id: "nt-01",
        title: "Chào mừng đến với TinHocPortal (CSE122)",
        message: "Hệ thống đã sẵn sàng đủ 6 chương Tin học đại cương kèm mô phỏng phần mềm từng bước và trắc nghiệm giải thích.",
        link: "visitor-course-overview.html",
        read: false,
        createdAt: "2026-12-23",
      },
      {
        id: "nt-02",
        title: `Có ${pendingCount} bài thực hành đang chờ giảng viên chấm`,
        message: "Giảng viên có thể mở mục Chấm bài nộp để ghi điểm và phản hồi trực tiếp cho sinh viên.",
        link: "teacher-grading.html",
        read: false,
        createdAt: "2026-12-22",
      },
      {
        id: "nt-03",
        title: "Cập nhật ngân hàng câu hỏi & cẩm nang phím tắt",
        message: "Đã bổ sung bộ phím tắt cho Word, Excel, PowerPoint, File Explorer, Chrome và Scratch.",
        link: "visitor-shortcuts-guide.html",
        read: true,
        createdAt: "2026-12-21",
      },
    ];
  }

  function loadNotifications() {
    const fromApi = safeList("notifications");
    if (fromApi.length) return { source: "api", items: fromApi };
    try {
      const raw = localStorage.getItem(NOTIF_STORAGE_KEY);
      if (!raw) {
        const defaults = buildDefaultNotifications();
        localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(defaults));
        return { source: "local", items: defaults };
      }
      const parsed = JSON.parse(raw);
      return { source: "local", items: Array.isArray(parsed) ? parsed : buildDefaultNotifications() };
    } catch {
      return { source: "local", items: buildDefaultNotifications() };
    }
  }

  window.THP.pages["notifications"] = function () {
    const root = document.getElementById("notif-list-root");
    if (!root) return;

    const markRead = (id) => {
      const { source, items } = loadNotifications();
      if (source === "api") {
        window.THP.api.update("notifications", id, { read: true });
      } else {
        const target = items.find((n) => String(n.id) === String(id));
        if (target) target.read = true;
        localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(items));
      }
    };

    const render = () => {
      const { items: list } = loadNotifications();
      if (!list.length) {
        root.innerHTML = window.THP.ui.renderStatePlaceholder("empty");
        return;
      }
      root.innerHTML = list
        .map(
          (n) => `<article class="card mb-2" style="border-left:4px solid ${n.read ? "var(--border-strong)" : "var(--primary-600)"};">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:1rem;flex-wrap:wrap;">
              <div>
                <div style="display:flex;gap:0.45rem;align-items:center;margin-bottom:0.25rem;">
                  <span class="badge ${n.read ? "badge-neutral" : "badge-primary"}">${n.read ? "Đã đọc" : "Mới"}</span>
                  <span class="text-muted" style="font-size:0.78rem;">${formatDate(n.createdAt)}</span>
                </div>
                <h3 style="margin-bottom:0.2rem;">${escapeHtml(n.title)}</h3>
                <p style="margin:0;font-size:0.88rem;">${escapeHtml(n.message)}</p>
              </div>
              <div style="display:flex;gap:0.45rem;">
                <a href="${escapeHtml(n.link || "index.html")}" class="btn btn-sm btn-outline">Xem chi tiết</a>
                ${!n.read ? `<button class="btn btn-sm btn-secondary" data-read-n="${escapeHtml(n.id)}">Đánh dấu đã đọc</button>` : ""}
              </div>
            </div>
          </article>`
        )
        .join("");

      root.querySelectorAll("[data-read-n]").forEach((btn) => {
        btn.addEventListener("click", () => {
          markRead(btn.dataset.readN);
          render();
        });
      });
    };
    document.getElementById("btn-mark-all-read")?.addEventListener("click", () => {
      const { source, items } = loadNotifications();
      if (source === "api") {
        items.forEach((n) => window.THP.api.update("notifications", n.id, { read: true }));
      } else {
        items.forEach((n) => (n.read = true));
        localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(items));
      }
      toast("Đã đánh dấu tất cả thông báo là đã đọc.", "success");
      render();
    });
    window.THP.ui.attachStateControls("notif-list-root", render);
    render();
  };

  window.THP.pages["chat"] = function () {
    const feed = document.getElementById("chat-feed");
    const form = document.getElementById("chat-form");
    const input = document.getElementById("chat-input");
    const aiToggle = document.getElementById("chat-ask-ai");

    const render = () => {
      const msgs = safeList("chatMessages").slice().reverse();
      feed.innerHTML = msgs
        .map(
          (m) => `<div class="card mb-2" style="padding:0.9rem;${m.role === "ai" ? "border-color:rgba(79,70,229,0.45);background:rgba(79,70,229,0.04);" : ""}">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.35rem;">
              <strong>${m.role === "ai" ? "🤖 " : ""}${escapeHtml(m.sender)}</strong>
              <span class="badge badge-neutral">${escapeHtml(m.role)}</span>
            </div>
            <p style="margin:0;font-size:0.9rem;white-space:pre-line;">${escapeHtml(m.text)}</p>
          </div>`
        )
        .join("");
    };

    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      const user = window.THP.auth.getCurrentUser();
      window.THP.api.create("chatMessages", { sender: user.name, role: user.role, text });
      input.value = "";
      render();

      if (aiToggle?.checked) {
        window.THP.ai
          .adviseSteps(text, false)
          .then((res) => {
            window.THP.api.create("chatMessages", {
              sender: "AI Software Step Advisor",
              role: "ai",
              text: `${res.data.title} (${res.confidence}):\n${res.data.steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}\n💡 ${res.data.explanation} (Phím tắt: ${res.data.shortcut})`,
            });
            render();
          })
          .catch(() => {});
      }
    });
    render();
  };

  window.THP.pages["403"] = function () {
    const req = new URLSearchParams(window.location.search).get("required");
    const el = document.getElementById("err-403-detail");
    if (req && el) {
      el.textContent = `Trang bạn vừa truy cập yêu cầu quyền "${window.THP.auth.ROLE_LABELS[req] || req}". Hãy đăng nhập đúng vai trò hoặc chuyển vai trò trên thanh công cụ.`;
    }
  };
})();
