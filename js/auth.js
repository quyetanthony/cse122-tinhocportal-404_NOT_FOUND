(function () {
  "use strict";

  const THP = window.THP = window.THP || {};
  const api = THP.api;
  if (!api) throw new Error("Hãy nạp js/api.js trước js/auth.js.");

  // Dùng khóa mới vì phiên bản cũ chưa đối chiếu mật khẩu.
  const SESSION_KEY = "tinhocportal_session_v2";
  const GUEST = Object.freeze({
    id: "guest", name: "Khách tham quan", role: "visitor",
    email: "guest@tinhocportal.edu.vn", avatar: "KH", className: "Khách"
  });
  const DEMO_IDS = Object.freeze({
    student: "u-sv1", teacher: "u-gv1", admin: "u-ad1"
  });
  const ROLE_HOME = Object.freeze({
    visitor: "visitor-course-overview.html",
    student: "student-dashboard.html",
    teacher: "teacher-dashboard.html",
    // TODO(TASK-09): đổi thành "admin-dashboard.html" ngay khi gộp nhánh feature/sv2-admin-portal
    admin: "profile.html"
  });
  const ROLE_LABELS = Object.freeze({
    visitor: "Khách", student: "Sinh viên",
    teacher: "Giảng viên", admin: "Quản trị viên"
  });

  function fail(error) {
    return { ok: false, error };
  }

  function clean(value) {
    return typeof value === "string" ? value.trim() : "";
  }

  function findByEmail(email) {
    const key = clean(email).toLowerCase();
    return api.list("users").find(user => clean(user.email).toLowerCase() === key);
  }

  // Chỉ gửi thông tin cần hiển thị cho giao diện.
  function publicUser(user) {
    const { password, ...profile } = user;
    return profile;
  }

  function isActive(user) {
    return user?.status === "active" && Object.hasOwn(DEMO_IDS, user.role);
  }

  // 1. Đọc lại tài khoản để phát hiện thay đổi sau khi đăng nhập.
  function getCurrentUser() {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return GUEST;

    let session;
    try {
      session = JSON.parse(raw);
    } catch {
      localStorage.removeItem(SESSION_KEY);
      return GUEST;
    }

    const user = session?.userId != null ? api.get("users", session.userId) : null;
    if (!isActive(user) || user.role !== session.role ||
        (session.demo && api.getConfig().strictRoleGuard)) {
      localStorage.removeItem(SESSION_KEY);
      return GUEST;
    }
    return publicUser(user);
  }

  function getRole() {
    return getCurrentUser().role;
  }

  function startSession(user, action) {
    const session = { userId: user.id, role: user.role, demo: action === "SWITCH_ROLE" };
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch {
      return fail("Không lưu được phiên. Kiểm tra bộ nhớ trình duyệt rồi đăng nhập lại.");
    }
    // Lỗi ghi nhật ký không làm mất phiên đã tạo.
    try {
      api.logAction(action, user.email, ROLE_LABELS[user.role]);
    } catch (error) {
      console.warn("Chưa ghi được nhật ký.", error);
    }
    return { ok: true, user: publicUser(user), redirect: ROLE_HOME[user.role] };
  }

  // 2. So sánh chính xác mật khẩu, kể cả chữ hoa, chữ thường và khoảng trắng.
  function login(email, password) {
    if (!clean(email) || !clean(password)) return fail("Hãy nhập email và mật khẩu.");
    const user = findByEmail(email);
    if (!user || user.password !== password) return fail("Email hoặc mật khẩu không đúng.");
    if (!isActive(user)) return fail("Tài khoản đã bị khóa hoặc không còn hoạt động.");
    return startSession(user, "LOGIN");
  }

  // 3. Biểu mẫu công khai chỉ tạo tài khoản sinh viên.
  function register(input) {
    const name = clean(input?.name);
    const email = clean(input?.email).toLowerCase();
    const password = input?.password;
    if (!name) return fail("Hãy nhập họ tên.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Email không hợp lệ.");
    if (clean(password).length < 6) return fail("Mật khẩu cần ít nhất 6 ký tự.");
    if (input.role && input.role !== "student") return fail("Chỉ được tự đăng ký vai trò sinh viên.");
    if (findByEmail(email)) return fail("Email này đã được đăng ký.");

    const avatar = name.split(/\s+/).slice(-2).map(word => word[0]).join("").toUpperCase();
    const user = api.create("users", {
      name, email, password, role: "student", status: "active",
      studentCode: clean(input.studentCode), className: clean(input.className),
      avatar, bio: ""
    });
    const result = startSession(user, "REGISTER");
    return result.ok ? result : fail("Đã tạo tài khoản. Hãy đăng nhập lại.");
  }

  // 4. Chỉ dùng chuyển vai trò để trình diễn. Bật strictRoleGuard để tắt chuyển nhanh.
  function switchRole(role, shouldRedirect = true) {
    if (!Object.hasOwn(ROLE_LABELS, role)) return fail("Vai trò không hợp lệ.");
    let result;
    if (role === "visitor") {
      localStorage.removeItem(SESSION_KEY);
      result = { ok: true, user: GUEST, redirect: ROLE_HOME.visitor };
    } else {
      if (api.getConfig().strictRoleGuard) return fail("Hãy đăng nhập bằng tài khoản tương ứng.");
      const user = api.get("users", DEMO_IDS[role]);
      if (!isActive(user) || user.role !== role) {
        return fail("Tài khoản demo không tồn tại, bị khóa hoặc sai vai trò.");
      }
      result = startSession(user, "SWITCH_ROLE");
    }
    if (result.ok && shouldRedirect) window.location.href = result.redirect;
    return result;
  }

  function logout(shouldRedirect = true) {
    localStorage.removeItem(SESSION_KEY);
    if (shouldRedirect) window.location.href = "login.html";
    return { ok: true, redirect: "login.html" };
  }

  THP.auth = { ROLE_HOME, ROLE_LABELS, getCurrentUser, getRole, login, register, switchRole, logout };
})();