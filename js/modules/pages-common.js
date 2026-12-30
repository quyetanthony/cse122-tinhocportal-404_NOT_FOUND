/**
 * Controllers for Common Portal & Error Pages (Profile, Settings, Notifications, 403)
 */
(function () {
  window.THP = window.THP || {};
  window.THP.pages = window.THP.pages || {};

  const {
    escapeHtml,
    safeHref,
    formatDate,
    toast,
    setFieldError,
    applyTheme,
    attachStateControls,
    getNotifications,
    saveNotifications,
    refreshTopbarBadge,
    refreshShellUser,
  } = window.THP.ui;

  window.THP.pages["profile"] = function () {
    const form = document.getElementById("profile-form");
    const guestBanner = document.getElementById("profile-guest-banner");
    const nameEl = document.getElementById("pf-name");
    const emailEl = document.getElementById("pf-email");
    const codeEl = document.getElementById("pf-code");
    const classEl = document.getElementById("pf-class");
    const bioEl = document.getElementById("pf-bio");
    const submitBtn = form?.querySelector('button[type="submit"]');

    const syncFormWithUser = () => {
      const user = window.THP.auth.getCurrentUser();
      const isGuest = !user || user.id === "guest";
      if (guestBanner) guestBanner.hidden = !isGuest;
      if (nameEl) {
        nameEl.value = user.name || "";
        nameEl.disabled = isGuest;
      }
      if (emailEl) emailEl.value = user.email || "";
      if (codeEl) codeEl.value = user.studentCode || (isGuest ? "KHACH" : user.id || "");
      if (classEl) {
        classEl.value = user.className || "";
        classEl.disabled = isGuest;
      }
      if (bioEl) {
        bioEl.value = user.bio || "";
        bioEl.disabled = isGuest;
      }
      if (submitBtn) submitBtn.disabled = isGuest;
    };

    syncFormWithUser();

    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      const currentUser = window.THP.auth.getCurrentUser();
      if (!currentUser || currentUser.id === "guest") {
        toast("Vui lòng đăng nhập tài khoản trước khi lưu hồ sơ cá nhân.", "warning");
        return;
      }
      const nameVal = (nameEl?.value || "").trim();
      if (nameVal.length < 2) {
        setFieldError(nameEl, "Vui lòng nhập họ và tên tối thiểu 2 ký tự.");
        return;
      }
      setFieldError(nameEl, "");

      const initials = nameVal
        .split(/\s+/)
        .filter(Boolean)
        .slice(-2)
        .map((w) => w[0])
        .join("")
        .toUpperCase();

      try {
        window.THP.api.update("users", currentUser.id, {
          name: nameVal,
          className: (classEl?.value || "").trim(),
          bio: (bioEl?.value || "").trim(),
          avatar: initials || currentUser.avatar || "U",
        });
        refreshShellUser?.();
        syncFormWithUser();
        toast("✓ Đã lưu cập nhật hồ sơ cá nhân!", "success");
      } catch (err) {
        toast(err?.message || "Không thể lưu hồ sơ cá nhân. Vui lòng thử lại.", "danger");
      }
    });
  };

  function isValidLocalJsonServerUrl(rawUrl) {
    try {
      const parsed = new URL(rawUrl);
      return (
        ["http:", "https:"].includes(parsed.protocol) &&
        ["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname)
      );
    } catch {
      return false;
    }
  }

  window.THP.pages["settings"] = function () {
    const cfg = window.THP.api.getConfig();
    const themeSel = document.getElementById("set-theme");
    const apiSel = document.getElementById("set-api-mode");
    const apiUrl = document.getElementById("set-api-url");
    const guardChk = document.getElementById("set-role-guard");
    if (themeSel) themeSel.value = cfg.theme === "dark" ? "dark" : "light";
    if (apiSel) apiSel.value = cfg.apiMode || "local";
    if (apiUrl) apiUrl.value = cfg.apiBaseUrl || "http://localhost:3001";
    if (guardChk) guardChk.checked = Boolean(cfg.strictRoleGuard);

    document.getElementById("settings-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const rawUrl = (apiUrl?.value || "").trim() || "http://localhost:3001";
      if (!isValidLocalJsonServerUrl(rawUrl)) {
        setFieldError(
          apiUrl,
          "URL JSON Server chỉ hỗ trợ máy cục bộ (ví dụ: http://localhost:3001 hoặc http://127.0.0.1:3001)."
        );
        return;
      }
      setFieldError(apiUrl, "");

      try {
        applyTheme(themeSel?.value || "light");
        window.THP.api.setConfig({
          apiMode: apiSel?.value || "local",
          apiBaseUrl: rawUrl,
          strictRoleGuard: Boolean(guardChk?.checked),
        });
        if (apiUrl) apiUrl.value = rawUrl;
        refreshShellUser?.();
        toast("✓ Đã lưu cấu hình hệ thống!", "success");
      } catch (err) {
        toast(err?.message || "Không thể lưu cài đặt hệ thống.", "danger");
      }
    });

    document.getElementById("set-reset-db")?.addEventListener("click", () => {
      const ok =
        typeof window.confirm === "function"
          ? window.confirm(
              "Bạn có chắc chắn muốn khôi phục toàn bộ dữ liệu về trạng thái gốc (db.json)? Mọi thay đổi thử nghiệm sẽ được đặt lại."
            )
          : true;
      if (!ok) return;

      try {
        window.THP.api.reset();
        localStorage.removeItem("tinhocportal_notifications_v1");
        localStorage.removeItem("tinhocportal_announcements_v1");
        localStorage.removeItem("tinhocportal_topic_feedbacks_v1");
        refreshTopbarBadge?.();
        refreshShellUser?.();
        toast("↻ Đã khôi phục toàn bộ dữ liệu mẫu ban đầu (db.json)!", "info");
      } catch (err) {
        toast(err?.message || "Không thể khôi phục dữ liệu mẫu.", "danger");
      }
    });
  };

  window.THP.pages["notifications"] = function () {
    const root = document.getElementById("notif-list-root");
    if (!root) return;

    const markRead = (id) => {
      try {
        const { source, items } = getNotifications();
        if (source === "api") {
          window.THP.api.update("notifications", id, { read: true });
          refreshTopbarBadge?.();
        } else {
          const target = items.find((n) => String(n.id) === String(id));
          if (target) target.read = true;
          saveNotifications(items);
        }
      } catch (err) {
        toast(err?.message || "Không thể cập nhật trạng thái thông báo.", "danger");
      }
    };

    const render = () => {
      const { items: list } = getNotifications();
      refreshTopbarBadge?.();
      if (!list.length) {
        root.innerHTML = window.THP.ui.renderStatePlaceholder("empty");
        return;
      }
      root.innerHTML = list
        .map((n) => {
          const href = safeHref ? safeHref(n.link) : "index.html";
          return `<article class="card mb-2" style="border-left:4px solid ${n.read ? "var(--border-strong)" : "var(--primary-600)"};">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:1rem;flex-wrap:wrap;">
              <div style="flex:1;min-width:0;">
                <div style="display:flex;gap:0.45rem;align-items:center;flex-wrap:wrap;margin-bottom:0.25rem;">
                  <span class="badge ${n.read ? "badge-neutral" : "badge-primary"}">${n.read ? "Đã đọc" : "Mới"}</span>
                  <span class="text-muted" style="font-size:0.78rem;">${formatDate(n.createdAt)}</span>
                </div>
                <h3 style="margin-bottom:0.2rem;">${escapeHtml(n.title)}</h3>
                <p style="margin:0;font-size:0.88rem;">${escapeHtml(n.message)}</p>
              </div>
              <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
                <a href="${escapeHtml(href)}" class="btn btn-sm btn-outline">Xem chi tiết</a>
                ${!n.read ? `<button type="button" class="btn btn-sm btn-secondary" data-read-n="${escapeHtml(n.id)}">Đánh dấu đã đọc</button>` : ""}
              </div>
            </div>
          </article>`;
        })
        .join("");

      root.querySelectorAll("[data-read-n]").forEach((btn) => {
        btn.addEventListener("click", () => {
          markRead(btn.dataset.readN);
          render();
        });
      });
    };

    const stateCtrl = attachStateControls("notif-list-root", render);

    document.getElementById("btn-mark-all-read")?.addEventListener("click", () => {
      try {
        const { source, items } = getNotifications();
        if (source === "api") {
          items.forEach((n) => window.THP.api.update("notifications", n.id, { read: true }));
          refreshTopbarBadge?.();
        } else {
          items.forEach((n) => (n.read = true));
          saveNotifications(items);
        }
        stateCtrl?.syncNormal?.();
        toast("Đã đánh dấu tất cả thông báo là đã đọc.", "success");
        render();
      } catch (err) {
        toast(err?.message || "Không thể đánh dấu thông báo đã đọc.", "danger");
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
