// TinHocPortal • Mock API cho dữ liệu demo.
// Nạp js/seed-data.js trước js/api.js. Các trang gọi THP.api.list("users"), ...
(function () {
  "use strict";

  const THP = window.THP = window.THP || {};
  const DB_KEY = "tinhocportal_db_v1";
  const CFG_KEY = "tinhocportal_cfg_v1";
  const TABLES = [
    "users", "chapters", "lessons", "practices",
    "submissions", "quizzes", "softwareTitles", "quizAttempts"
  ];
  const DEFAULTS = {
    apiMode: "local",
    apiBaseUrl: "http://localhost:3001",
    theme: "light",
    strictRoleGuard: false
  };

  // 1. Kiểm tra dữ liệu trước khi dùng hoặc ghi đè bản đã lưu.
  function checkObject(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      throw new Error("Cần truyền một đối tượng dữ liệu.");
    }
  }

  function validateDB(db) {
    checkObject(db);
    for (const name of TABLES) {
      if (!Array.isArray(db[name])) throw new Error("Thiếu hoặc sai mảng " + name);
    }
    // Cho phép bảng mở rộng như auditLogs, nhưng ID phải duy nhất trong từng bảng.
    for (const [name, rows] of Object.entries(db)) {
      if (!Array.isArray(rows)) continue;
      const ids = new Set();
      for (const row of rows) {
        const id = row?.id;
        if (!(typeof id === "string" && id.trim()) && !Number.isFinite(id)) {
          throw new Error("Bản ghi thiếu ID hợp lệ trong " + name);
        }
        if (ids.has(String(id))) throw new Error("Trùng ID " + id + " trong " + name);
        ids.add(String(id));
      }
    }
    for (const user of db.users) {
      if (
        !user ||
        typeof user.name !== "string" || !user.name.trim() ||
        typeof user.email !== "string" || !user.email.trim() ||
        !["student", "teacher", "admin"].includes(user.role) ||
        !["active", "disabled"].includes(user.status)
      ) {
        throw new Error("Bản ghi người dùng không hợp lệ: " + (user?.id ?? "không rõ ID"));
      }
    }
    return db;
  }

  function saveDB(db) {
    // Nếu bộ nhớ đầy hoặc bị chặn, báo lỗi cho trang gọi, tránh báo lưu thành công.
    localStorage.setItem(DB_KEY, JSON.stringify(db));
    return db;
  }

  function reset() {
    if (!THP.SEED_DATA) {
      throw new Error("Chưa có THP.SEED_DATA. Hãy nạp js/seed-data.js trước js/api.js.");
    }
    return saveDB(validateDB(JSON.parse(JSON.stringify(THP.SEED_DATA))));
  }

  function loadDB() {
    const raw = localStorage.getItem(DB_KEY);
    if (raw === null) return reset(); // Chỉ dùng mẫu khi chưa có dữ liệu.
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new Error("Dữ liệu LocalStorage bị hỏng định dạng JSON. Hãy sao lưu dữ liệu thô trước khi khôi phục.");
    }
    return validateDB(parsed);
  }

  // 2. Cấu hình dùng chung cho các trang.
  function getConfig() {
    try {
      return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(CFG_KEY)) };
    } catch (error) {
      console.warn("Không đọc được cấu hình, dùng mặc định.", error);
      return { ...DEFAULTS };
    }
  }

  function setConfig(patch) {
    checkObject(patch);
    const config = { ...getConfig(), ...patch };
    localStorage.setItem(CFG_KEY, JSON.stringify(config));
    return config;
  }

  // 3. Đọc, thêm, sửa, xóa. Không cho sửa nhầm tên bảng hoặc ID.
  function table(db, name) {
    if (typeof name !== "string" || !/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(name)) {
      throw new Error("Tên bảng không hợp lệ.");
    }
    if (name === "auditLogs" && !Object.hasOwn(db, name)) db[name] = [];
    if (!Object.hasOwn(db, name) || !Array.isArray(db[name])) {
      throw new Error("Không tìm thấy bảng " + name);
    }
    return db[name];
  }

  function list(name) {
    return table(loadDB(), name);
  }

  function findIndex(rows, id) {
    return rows.findIndex(row => String(row.id) === String(id));
  }

  function get(name, id) {
    const rows = list(name);
    return rows[findIndex(rows, id)] ?? null;
  }

  function create(name, payload) {
    checkObject(payload);
    const db = loadDB();
    const rows = table(db, name);
    const now = new Date().toISOString();
    const suffix = window.crypto?.randomUUID?.() ?? Date.now() + "-" + Math.random().toString(36).slice(2);
    const id = payload.id ?? name.slice(0, 2).toLowerCase() + "-" + suffix;
    const record = { ...payload, id, createdAt: now, updatedAt: now };
    rows.unshift(record);
    saveDB(validateDB(db));
    syncRemote("POST", name, record);
    return record;
  }

  function update(name, id, patch) {
    checkObject(patch);
    const db = loadDB();
    const rows = table(db, name);
    const index = findIndex(rows, id);
    if (index === -1) return null;

    const old = rows[index];
    const record = {
      ...old, ...patch, id: old.id, createdAt: old.createdAt,
      updatedAt: new Date().toISOString()
    };
    rows[index] = record;
    saveDB(validateDB(db));
    syncRemote("PATCH", name + "/" + encodeURIComponent(old.id), record);
    return record;
  }

  // Lưu trữ hoặc vô hiệu hóa nhưng vẫn giữ bản ghi.
  function archive(name, id, field = "status", value = "archived") {
    return update(name, id, { [field]: value });
  }

  function remove(name, id) {
    const db = loadDB();
    const rows = table(db, name);
    const index = findIndex(rows, id);
    if (index === -1) return false;
    rows.splice(index, 1);
    saveDB(db);
    syncRemote("DELETE", name + "/" + encodeURIComponent(id));
    return true;
  }

  function logAction(action, target, detail) {
    const user = THP.auth?.getCurrentUser?.();
    const actor = user ? user.name + " (" + user.role + ")" : "Khách (visitor)";
    return create("auditLogs", { actor, action, target, detail });
  }

  // 4. Tùy chọn gửi thay đổi một chiều sang JSON Server trên máy.
  // Ghi cục bộ trước. Nếu máy chủ lỗi, dữ liệu cục bộ vẫn còn.
  async function syncRemote(method, path, body) {
    const config = getConfig();
    if (config.apiMode !== "json-server") return false;
    try {
      const base = new URL(config.apiBaseUrl);
      if (!["localhost", "127.0.0.1", "[::1]"].includes(base.hostname) ||
          !["http:", "https:"].includes(base.protocol)) {
        throw new Error("Chỉ hỗ trợ JSON Server trên máy cục bộ.");
      }
      const url = base.origin + base.pathname.replace(/\/+$/, "") + "/" + path;
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      if (!response.ok) throw new Error("HTTP " + response.status);
      return true;
    } catch (error) {
      console.warn("Chưa đồng bộ được với JSON Server.", error);
      return false;
    }
  }

  THP.api = {
    getConfig, setConfig, getAllData: loadDB,
    list, get, create, update, archive, remove, logAction, reset, syncRemote,
    exportJson: () => JSON.stringify(loadDB(), null, 2),
    importJson: text => saveDB(validateDB(JSON.parse(text)))
  };
})();