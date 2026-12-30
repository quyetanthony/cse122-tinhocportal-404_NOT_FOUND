/**
 * TinHocPortal Shared UI Shell, Badges, Validation, Toasts & State Simulator
 */
(function () {
  window.THP = window.THP || {};

  const NAV_MENUS = {
    visitor: [
      {
        title: "Khám phá Tin học đại cương",
        items: [
          { href: "index.html", icon: "🏠", label: "Trang chủ" },
          { href: "visitor-course-overview.html", icon: "📚", label: "Tổng quan khóa học" },
          { href: "visitor-practice-preview.html", icon: "💻", label: "Bài thực hành mẫu" },
          { href: "visitor-topic-feedback.html", icon: "💡", label: "Góp ý chủ đề" },
          { href: "visitor-software-catalog.html", icon: "🧩", label: "Danh mục phần mềm" },
          { href: "visitor-shortcuts-guide.html", icon: "⌨️", label: "Tra cứu phím tắt" },
        ],
      },
      {
        title: "Tài khoản",
        items: [
          { href: "login.html", icon: "🔐", label: "Đăng nhập" },
          { href: "register.html", icon: "📝", label: "Đăng ký tài khoản" },
          { href: "forgot-password.html", icon: "🔑", label: "Quên mật khẩu" },
        ],
      },
    ],
    student: [
      {
        title: "Học tập & Thực hành (SV)",
        items: [
          { href: "student-dashboard.html", icon: "🗺️", label: "Bảng điều khiển & Sơ đồ" },
          { href: "student-lesson-view.html", icon: "🎬", label: "Xem bài giảng & Menu" },
          { href: "student-practice-list.html", icon: "📂", label: "Kho bài thực hành" },
          { href: "student-practice-do.html", icon: "🖥️", label: "Thực hành mô phỏng", badge: "Hot" },
          { href: "student-quiz.html", icon: "⚡", label: "Trắc nghiệm nhanh" },
          { href: "student-submission-result.html", icon: "📥", label: "Kết quả nộp bài" },
        ],
      },
      {
        title: "Tiến độ & Tra cứu",
        items: [
          { href: "student-quiz.html#quiz-history", icon: "📈", label: "Lịch sử trắc nghiệm" },
          { href: "visitor-course-overview.html", icon: "📖", label: "Tổng quan 6 chương" },
          { href: "visitor-shortcuts-guide.html", icon: "⌨️", label: "Cẩm nang phím tắt" },
          { href: "visitor-software-catalog.html", icon: "🧩", label: "Danh mục phần mềm" },
        ],
      },
    ],
    teacher: [
      {
        title: "Giảng dạy & Đánh giá (GV)",
        items: [
          { href: "teacher-dashboard.html", icon: "📊", label: "Bảng điều khiển GV" },
          { href: "teacher-practice-manage.html", icon: "🛠️", label: "Quản lý thực hành" },
          { href: "teacher-lesson-manage.html", icon: "✍️", label: "Soạn bài giảng" },
          { href: "teacher-grading.html", icon: "✅", label: "Chấm bài nộp" },
          { href: "teacher-analysis.html", icon: "📉", label: "Phân tích năng lực lớp" },
        ],
      },
      {
        title: "Lớp học & Ngân hàng đề",
        items: [
          { href: "teacher-quiz-manage.html", icon: "🗂️", label: "Ngân hàng trắc nghiệm" },
          { href: "teacher-class-management.html", icon: "👥", label: "Quản lý lớp học phần" },
          { href: "teacher-announcements.html", icon: "📢", label: "Thông báo lớp học" },
        ],
      },
    ],
    admin: [
      {
        title: "Quản trị hệ thống (Admin)",
        items: [
          { href: "admin-dashboard.html", icon: "🛡️", label: "Tổng quan hệ thống" },
          { href: "admin-user-management.html", icon: "👤", label: "Quản lý người dùng" },
          { href: "admin-curriculum-config.html", icon: "⚙️", label: "Cấu hình khóa học" },
        ],
      },
      {
        title: "Tiện ích dùng chung",
        items: [
          { href: "profile.html", icon: "🪪", label: "Hồ sơ cá nhân" },
          { href: "notifications.html", icon: "🔔", label: "Thông báo" },
          { href: "settings.html", icon: "🎛️", label: "Cài đặt hệ thống" },
        ],
      },
    ],
  };

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  const NOTIF_STORAGE_KEY = "tinhocportal_notifications_v1";

  function safeHref(rawLink) {
    const link = String(rawLink || "").trim();
    return /^[a-zA-Z0-9._-]+\.html(?:[?#][^\s"<>]*)?$/.test(link) ? link : "index.html";
  }

  function buildDefaultNotifications() {
    let pendingCount = 0;
    try {
      const subs = window.THP.api.list("submissions") || [];
      pendingCount = subs.filter((s) => s.status === "pending").length;
    } catch {}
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

  function getNotifications() {
    try {
      const fromApi = window.THP.api.list("notifications");
      if (Array.isArray(fromApi) && fromApi.length) {
        return { source: "api", items: fromApi };
      }
    } catch {}
    try {
      const raw = localStorage.getItem(NOTIF_STORAGE_KEY);
      if (!raw) {
        const defaults = buildDefaultNotifications();
        localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(defaults));
        return { source: "local", items: defaults };
      }
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return { source: "local", items: parsed };
    } catch {}
    return { source: "local", items: buildDefaultNotifications() };
  }

  function refreshTopbarBadge() {
    const bell = document.getElementById("thp-notif-bell") || document.querySelector('.topbar a[href="notifications.html"]');
    if (!bell) return;
    const { items } = getNotifications();
    const unread = items.filter((n) => !n.read).length;
    bell.title = `Thông báo (${unread} chưa đọc)`;
    bell.setAttribute("aria-label", `Thông báo (${unread} chưa đọc)`);
    let dot = bell.querySelector(".notif-dot");
    if (unread > 0 && !dot) {
      dot = document.createElement("span");
      dot.className = "notif-dot";
      bell.appendChild(dot);
    } else if (unread === 0 && dot) {
      dot.remove();
    }
  }

  function saveNotifications(items) {
    localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(items));
    refreshTopbarBadge();
  }

  function pushNotification({ title, message, link = "notifications.html" } = {}) {
    try {
      const { source, items } = getNotifications();
      if (source === "api") {
        window.THP.api.create("notifications", {
          title: String(title || "Thông báo mới"),
          message: String(message || ""),
          link: safeHref(link),
          read: false,
        });
        refreshTopbarBadge();
        return;
      }
      const record = {
        id: "nt-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
        title: String(title || "Thông báo mới"),
        message: String(message || ""),
        link: safeHref(link),
        read: false,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      items.unshift(record);
      saveNotifications(items);
    } catch {}
  }

  function refreshShellUser() {
    const user = window.THP.auth.getCurrentUser();
    const role = window.THP.auth.getRole();
    const roleSel = document.getElementById("thp-role-select");
    if (roleSel) roleSel.value = role;

    const chip = document.getElementById("thp-user-chip");
    if (chip) {
      chip.href = role === "visitor" ? "login.html" : "profile.html";
      chip.className = `btn btn-sm ${role === "visitor" ? "btn-primary" : "btn-secondary"}`;
      const shortName = String(user.name || "Người dùng").trim().split(/\s+/).slice(-1)[0];
      chip.textContent = role === "visitor" ? "Đăng nhập" : `${user.avatar || "U"} · ${shortName}`;
    }

    const sbAvatar = document.getElementById("thp-sidebar-avatar");
    if (sbAvatar) sbAvatar.textContent = user.avatar || "TH";
    const sbName = document.getElementById("thp-sidebar-name");
    if (sbName) sbName.textContent = user.name || "";
    const sbMeta = document.getElementById("thp-sidebar-meta");
    if (sbMeta) {
      sbMeta.textContent = `${window.THP.auth.ROLE_LABELS[role] || "Khách"} · ${user.className || "CSE122"}`;
    }
  }

  function applyTheme(theme) {
    const next = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    try {
      window.THP.api.setConfig({ theme: next });
    } catch {}
    const toggleBtn = document.getElementById("thp-theme-toggle");
    if (toggleBtn) toggleBtn.textContent = next === "dark" ? "☀️" : "🌙";
    const themeSel = document.getElementById("set-theme");
    if (themeSel && themeSel.value !== next) themeSel.value = next;
  }

  function initTheme() {
    const cfg = window.THP.api.getConfig();
    document.documentElement.setAttribute("data-theme", cfg.theme === "dark" ? "dark" : "light");
  }

  function currentFile() {
    const path = window.location.pathname.split("/").pop();
    return path || "index.html";
  }

  function bindComingSoon(root) {
    root.querySelectorAll("[data-coming-soon]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        const label = el.dataset.comingSoon || "Mục này";
        toast(`🚧 "${label}" đang được nhóm hoàn thiện và sẽ mở sau khi duyệt PR tiếp theo.`, "info");
      });
    });
  }

  function renderTopbar(isPublic) {
    const user = window.THP.auth.getCurrentUser();
    const role = window.THP.auth.getRole();
    const { items: notifs } = getNotifications();
    const unread = notifs.filter((n) => !n.read).length;
    const file = currentFile();
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";

    const header = document.createElement("header");
    header.className = "topbar";
    header.innerHTML = `
      <div class="topbar-left">
        ${
          !isPublic
            ? `<button class="icon-btn mobile-menu-btn" id="thp-mobile-menu" aria-label="Mở menu điều hướng">☰</button>`
            : ""
        }
        <a href="index.html" class="brand-logo" aria-label="TinHocPortal Trang chủ">
          <span class="brand-mark">TH</span>
          <span>
            TinHocPortal
            <span class="brand-sub">Tin học đại cương · CSE122</span>
          </span>
        </a>
        ${
          isPublic
            ? `<nav class="public-nav" aria-label="Điều hướng chính">
                <a href="index.html" class="${file === "index.html" ? "active" : ""}">Trang chủ</a>
                <a href="visitor-course-overview.html" class="${file === "visitor-course-overview.html" ? "active" : ""}">Chương trình học</a>
                <a href="visitor-practice-preview.html" class="${file === "visitor-practice-preview.html" ? "active" : ""}">Thực hành mẫu</a>
                <a href="visitor-software-catalog.html" class="${file === "visitor-software-catalog.html" ? "active" : ""}">Phần mềm</a>
                <a href="visitor-shortcuts-guide.html" class="${file === "visitor-shortcuts-guide.html" ? "active" : ""}">Phím tắt</a>
                <a href="visitor-topic-feedback.html" class="${file === "visitor-topic-feedback.html" ? "active" : ""}">Góp ý</a>
              </nav>`
            : ""
        }
      </div>
      <div class="topbar-right">
        <label class="role-switcher" title="Chuyển nhanh vai trò demo">
          <span>Vai trò:</span>
          <select id="thp-role-select" aria-label="Chuyển vai trò trải nghiệm">
            <option value="visitor" ${role === "visitor" ? "selected" : ""}>👤 Khách</option>
            <option value="student" ${role === "student" ? "selected" : ""}>🎓 Sinh viên</option>
            <option value="teacher" ${role === "teacher" ? "selected" : ""}>👨‍🏫 Giảng viên</option>
            <option value="admin" ${role === "admin" ? "selected" : ""}>🛡️ Quản trị viên</option>
          </select>
        </label>
        <button class="icon-btn" id="thp-theme-toggle" title="Đổi giao diện Sáng / Tối" aria-label="Đổi giao diện Sáng Tối">
          ${isDark ? "☀️" : "🌙"}
        </button>
        <a href="notifications.html" id="thp-notif-bell" class="icon-btn" title="Thông báo (${unread} chưa đọc)" aria-label="Thông báo (${unread} chưa đọc)">
          🔔
          ${unread > 0 ? `<span class="notif-dot"></span>` : ""}
        </a>
        <a href="settings.html" class="icon-btn" title="Cài đặt" aria-label="Cài đặt">⚙️</a>
        <a href="${role === "visitor" ? "login.html" : "profile.html"}" id="thp-user-chip" class="btn btn-sm ${
      role === "visitor" ? "btn-primary" : "btn-secondary"
    }">
          ${role === "visitor" ? "Đăng nhập" : `${escapeHtml(user.avatar || "U")} · ${escapeHtml(String(user.name || "Người dùng").trim().split(/\s+/).slice(-1)[0])}`}
        </a>
      </div>
    `;

    header.querySelector("#thp-role-select").addEventListener("change", (e) => {
      const res = window.THP.auth.switchRole(e.target.value, true);
      if (res && !res.ok) {
        toast(res.error || "Không thể chuyển vai trò khi bật chế độ bảo vệ nghiêm ngặt.", "warning");
        e.target.value = window.THP.auth.getRole();
      }
    });

    header.querySelector("#thp-theme-toggle").addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
    });

    return header;
  }

  function renderSidebar(forcedRole) {
    const role = forcedRole || window.THP.auth.getRole();
    const groups = NAV_MENUS[role] || NAV_MENUS.visitor;
    const file = currentFile();
    const user = window.THP.auth.getCurrentUser();

    const aside = document.createElement("aside");
    aside.className = "sidebar";
    aside.id = "thp-sidebar";
    aside.setAttribute("aria-label", "Thanh điều hướng vai trò");

    aside.innerHTML = `
      <div class="card" style="padding: 0.85rem; background: var(--bg-subtle); border: none;">
        <div style="display:flex; align-items:center; gap:0.7rem;">
          <div id="thp-sidebar-avatar" class="brand-mark" style="width:38px;height:38px;font-size:0.85rem;">${escapeHtml(user.avatar || "TH")}</div>
          <div style="min-width:0;">
            <div id="thp-sidebar-name" style="font-weight:700;font-size:0.9rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(user.name)}</div>
            <div id="thp-sidebar-meta" class="text-muted" style="font-size:0.76rem;">${escapeHtml(window.THP.auth.ROLE_LABELS[role] || "Khách")} · ${escapeHtml(user.className || "CSE122")}</div>
          </div>
        </div>
      </div>
      ${groups
        .map(
          (g) => `
          <div>
            <div class="sidebar-group-title">${escapeHtml(g.title)}</div>
            <ul class="sidebar-nav">
              ${g.items
                .map((it) => {
                  if (it.comingSoon) {
                    return `
                <li>
                  <button type="button" class="btn-ghost" data-coming-soon="${escapeHtml(it.label)}" style="width:100%;display:flex;align-items:center;gap:0.65rem;padding:0.55rem 0.75rem;border:none;border-radius:var(--radius-md);cursor:pointer;text-align:left;opacity:0.72;">
                    <span>${it.icon}</span>
                    <span>${escapeHtml(it.label)}</span>
                    ${it.badge ? `<span class="sidebar-badge">${escapeHtml(it.badge)}</span>` : ""}
                  </button>
                </li>`;
                  }
                  const targetFile = String(it.href || "").split("#")[0];
                  return `
                <li>
                  <a href="${it.href}" class="${file === targetFile && !it.href.includes("#") ? "active" : ""}">
                    <span>${it.icon}</span>
                    <span>${escapeHtml(it.label)}</span>
                    ${it.badge ? `<span class="sidebar-badge">${escapeHtml(it.badge)}</span>` : ""}
                  </a>
                </li>`;
                })
                .join("")}
            </ul>
          </div>`
        )
        .join("")}
      <div style="margin-top:auto; padding-top:0.75rem; border-top:1px solid var(--border-color);">
        <ul class="sidebar-nav">
          <li><a href="profile.html" class="${file === "profile.html" ? "active" : ""}"><span>🪪</span><span>Hồ sơ cá nhân</span></a></li>
          <li><a href="settings.html" class="${file === "settings.html" ? "active" : ""}"><span>⚙️</span><span>Cài đặt giao diện</span></a></li>
          ${
            user.id === "guest" || role === "visitor"
              ? `<li><a href="login.html" id="thp-login-link"><span>🔐</span><span>Đăng nhập tài khoản</span></a></li>`
              : `<li><a href="login.html" id="thp-logout-link" data-thp-logout="true"><span>🚪</span><span>Đổi tài khoản / Đăng xuất</span></a></li>`
          }
        </ul>
      </div>
    `;

    const logoutLink = aside.querySelector("[data-thp-logout]");
    if (logoutLink) {
      logoutLink.addEventListener("click", (e) => {
        e.preventDefault();
        if (window.THP.auth && typeof window.THP.auth.logout === "function") {
          window.THP.auth.logout(true);
        } else {
          window.location.href = "login.html";
        }
      });
    }

    bindComingSoon(aside);
    return aside;
  }

  function renderFooter() {
    const footer = document.createElement("footer");
    footer.className = "site-footer";
    footer.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <div class="brand-logo mb-1">
              <span class="brand-mark">TH</span>
              <span>TinHocPortal</span>
            </div>
            <p style="font-size:0.88rem;">
              Hệ thống hỗ trợ giảng dạy &amp; học tập môn Tin học đại cương (BTL-20 · CSE122).
              Mô phỏng thao tác phần mềm từng bước, hoạt ảnh menu, trắc nghiệm giải thích và sơ đồ tư duy.
            </p>
          </div>
          <div>
            <h4 style="font-size:0.9rem;">Khám phá</h4>
            <ul class="footer-links">
              <li><a href="visitor-course-overview.html">Tổng quan chương trình</a></li>
              <li><a href="visitor-practice-preview.html">Bài thực hành mẫu</a></li>
              <li><a href="visitor-software-catalog.html">Danh mục phần mềm</a></li>
              <li><a href="visitor-shortcuts-guide.html">Tra cứu phím tắt</a></li>
            </ul>
          </div>
          <div>
            <h4 style="font-size:0.9rem;">Cổng vai trò</h4>
            <ul class="footer-links">
              <li><a href="student-dashboard.html">Cổng Sinh viên</a></li>
              <li><a href="teacher-dashboard.html">Cổng Giảng viên</a></li>
              <li><a href="admin-dashboard.html">Cổng Quản trị viên</a></li>
              <li><a href="student-quiz.html">Trắc nghiệm nhanh CSE122</a></li>
            </ul>
          </div>
          <div>
            <h4 style="font-size:0.9rem;">Tiện ích &amp; Kiểm thử</h4>
            <ul class="footer-links">
              <li><a href="profile.html">Hồ sơ cá nhân</a></li>
              <li><a href="settings.html">Cài đặt &amp; Dark Mode</a></li>
              <li><a href="notifications.html">Trung tâm thông báo</a></li>
              <li><a href="404.html">Kiểm thử trang 404</a> · <a href="403.html">403</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© 2026 TinHocPortal · BTL-20 CSE122 · Nhóm 404_NOT_FOUND (Phạm Hoàng Hải · Đỗ Thị Ngọc Ánh · Ngô Sỹ Quyết)</span>
          <span>Dữ liệu Mock API / LocalStorage · Responsive &amp; Dark Mode</span>
        </div>
      </div>
    `;
    return footer;
  }

  function mountShell() {
    initTheme();
    const layout = document.body.dataset.layout || "portal";
    const pageRole = document.body.dataset.role || "";

    const cfg = window.THP.api.getConfig();
    const currentRole = window.THP.auth.getRole();
    if (pageRole && ["student", "teacher", "admin"].includes(pageRole) && currentRole !== pageRole) {
      if (cfg.strictRoleGuard) {
        window.location.href = `403.html?required=${encodeURIComponent(pageRole)}`;
        return false;
      } else {
        const switched = window.THP.auth.switchRole(pageRole, false);
        if (!switched || !switched.ok) {
          window.location.href = `403.html?required=${encodeURIComponent(pageRole)}`;
          return false;
        }
      }
    }

    const isPublic = layout === "public" || layout === "auth" || layout === "error";
    const topbar = renderTopbar(isPublic);
    document.body.prepend(topbar);

    if (layout === "portal") {
      const existingMain = document.querySelector("main");
      const shell = document.createElement("div");
      shell.className = "portal-shell";
      const sidebar = renderSidebar(pageRole || window.THP.auth.getRole());
      const backdrop = document.createElement("div");
      backdrop.className = "sidebar-backdrop";
      backdrop.id = "thp-sidebar-backdrop";

      shell.appendChild(sidebar);
      if (existingMain) {
        existingMain.classList.add("portal-main");
        shell.appendChild(existingMain);
      }
      topbar.after(shell);
      shell.after(backdrop);

      const mobileBtn = document.getElementById("thp-mobile-menu");
      const toggleDrawer = () => {
        sidebar.classList.toggle("open");
        backdrop.classList.toggle("open");
      };
      if (mobileBtn) mobileBtn.addEventListener("click", toggleDrawer);
      backdrop.addEventListener("click", toggleDrawer);
    } else if (layout === "public") {
      document.body.appendChild(renderFooter());
    }

    if (!document.getElementById("thp-toasts")) {
      const t = document.createElement("div");
      t.id = "thp-toasts";
      t.className = "toast-container";
      t.setAttribute("aria-live", "polite");
      document.body.appendChild(t);
    }

    bindComingSoon(document);
    return true;
  }

  function toast(message, type = "info") {
    const wrap = document.getElementById("thp-toasts");
    if (!wrap) return;
    const el = document.createElement("div");
    el.className = `toast toast-${type}`;
    el.textContent = message;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      setTimeout(() => el.remove(), 250);
    }, 3400);
  }

  function softwareBadge(sw) {
    const map = {
      Word: ["badge-word", "📘 Word"],
      Excel: ["badge-excel", "📗 Excel"],
      PowerPoint: ["badge-ppt", "📙 PowerPoint"],
      "File Explorer": ["badge-os", "📂 File Explorer"],
      Windows: ["badge-os", "🪟 Windows"],
      Chrome: ["badge-security", "🌐 Chrome"],
      Security: ["badge-security", "🔒 An toàn TT"],
      Scratch: ["badge-algo", "🐱 Scratch"],
      Algorithm: ["badge-algo", "🔀 Thuật toán"],
    };
    const [cls, text] = map[sw] || ["badge-neutral", escapeHtml(sw || "Chung")];
    return `<span class="badge ${cls}">${text}</span>`;
  }

  function statusBadge(status) {
    const map = {
      active: ["badge-success", "● Đang hoạt động"],
      published: ["badge-success", "✓ Đã xuất bản"],
      graded: ["badge-success", "✓ Hoàn thành / Đã chấm"],
      completed: ["badge-success", "✓ Hoàn thành"],
      approved: ["badge-success", "✓ Đã duyệt"],
      pending: ["badge-warning", "⏳ Đang chờ"],
      draft: ["badge-neutral", "✎ Bản nháp"],
      rejected: ["badge-danger", "✕ Bị từ chối"],
      disabled: ["badge-danger", "⊘ Vô hiệu hóa"],
      archived: ["badge-neutral", "📦 Đã lưu trữ"],
      cancelled: ["badge-neutral", "✕ Đã hủy"],
    };
    const [cls, text] = map[status] || ["badge-neutral", escapeHtml(status || "—")];
    return `<span class="badge ${cls}">${text}</span>`;
  }

  function formatDate(iso) {
    if (!iso) return "—";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
  }

  function renderStatePlaceholder(state) {
    if (state === "loading") {
      return `
        <div class="grid grid-3">
          ${[1, 2, 3]
            .map(
              () => `<div class="card">
                <div class="skeleton" style="height:18px;width:45%;margin-bottom:12px;"></div>
                <div class="skeleton" style="height:24px;width:85%;margin-bottom:10px;"></div>
                <div class="skeleton" style="height:14px;width:100%;margin-bottom:6px;"></div>
                <div class="skeleton" style="height:14px;width:70%;"></div>
              </div>`
            )
            .join("")}
        </div>`;
    }
    if (state === "empty") {
      return `
        <div class="state-box">
          <div class="state-box-icon">📭</div>
          <h3>Chưa có dữ liệu phù hợp</h3>
          <p class="text-muted">Không tìm thấy bản ghi nào khớp bộ lọc hiện tại hoặc danh sách đang rỗng.</p>
          <button class="btn btn-secondary btn-sm" data-state-reset>Hiển thị lại dữ liệu</button>
        </div>`;
    }
    if (state === "error") {
      return `
        <div class="state-box" style="border-color: var(--danger-500);">
          <div class="state-box-icon">⚠️</div>
          <h3>Không thể tải dữ liệu từ Mock API</h3>
          <p class="text-muted">Kết nối giả lập gặp sự cố mạng hoặc máy chủ JSON Server chưa phản hồi.</p>
          <button class="btn btn-primary btn-sm" data-state-retry>↻ Thử tải lại</button>
        </div>`;
    }
    return "";
  }

  function attachStateControls(containerId, renderNormalFn) {
    const container = document.getElementById(containerId);
    if (!container) return;
    let bar = document.querySelector(`[data-state-bar="${containerId}"]`);
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "state-demo-bar";
      bar.dataset.stateBar = containerId;
      bar.innerHTML = `
        <span><strong>Kiểm thử trạng thái UI:</strong></span>
        <button class="btn btn-sm btn-primary" data-st="normal">Dữ liệu thật</button>
        <button class="btn btn-sm btn-secondary" data-st="loading">Đang tải</button>
        <button class="btn btn-sm btn-secondary" data-st="empty">Rỗng</button>
        <button class="btn btn-sm btn-secondary" data-st="error">Lỗi API</button>
      `;
      container.before(bar);
    }

    let retryTimer = null;
    let currentState = "normal";

    const cancelRetry = () => {
      if (retryTimer !== null) {
        clearTimeout(retryTimer);
        retryTimer = null;
      }
    };

    const syncButtons = (st) => {
      currentState = st;
      bar.dataset.currentState = st;
      bar.querySelectorAll("button").forEach((b) => {
        b.className = `btn btn-sm ${b.dataset.st === st ? "btn-primary" : "btn-secondary"}`;
      });
    };

    const setState = (st) => {
      cancelRetry();
      syncButtons(st);
      if (st === "normal") {
        renderNormalFn();
      } else {
        container.innerHTML = renderStatePlaceholder(st);
        const resetBtn = container.querySelector("[data-state-reset], [data-state-retry]");
        if (resetBtn) {
          resetBtn.addEventListener("click", () => {
            setState("loading");
            retryTimer = setTimeout(() => {
              retryTimer = null;
              if (currentState === "loading") setState("normal");
            }, 450);
          });
        }
      }
    };

    bar.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => setState(btn.dataset.st));
    });

    // Khi người dùng thao tác bộ lọc/tìm kiếm ở thanh .toolbar ngay phía trên, hủy timer cũ và đồng bộ lại trạng thái "Dữ liệu thật"
    const toolbar = container.parentElement?.querySelector(".toolbar");
    if (toolbar) {
      const onFilterActivity = () => {
        if (currentState !== "normal" || retryTimer !== null) {
          cancelRetry();
          syncButtons("normal");
        }
      };
      toolbar.addEventListener("input", onFilterActivity);
      toolbar.addEventListener("change", onFilterActivity);
    }

    return { setState, cancelRetry, syncNormal: () => { cancelRetry(); syncButtons("normal"); } };
  }

  function setFieldError(input, msg) {
    if (!input) return;
    input.classList.toggle("is-invalid", Boolean(msg));
    let err = input.parentElement.querySelector(".form-error");
    if (msg) {
      if (!err) {
        err = document.createElement("div");
        err.className = "form-error";
        input.parentElement.appendChild(err);
      }
      err.textContent = msg;
    } else if (err) {
      err.remove();
    }
  }

  window.THP.ui = {
    escapeHtml,
    safeHref,
    mountShell,
    toast,
    softwareBadge,
    statusBadge,
    formatDate,
    attachStateControls,
    renderStatePlaceholder,
    setFieldError,
    applyTheme,
    getNotifications,
    saveNotifications,
    pushNotification,
    refreshTopbarBadge,
    refreshShellUser,
  };
})();
