/**
 * TinHocPortal Main Entrypoint
 */
(function () {
  function renderRecoveryBanner(error) {
    const main = document.querySelector("main") || document.body;
    const box = document.createElement("section");
    box.className = "card";
    box.setAttribute("role", "alert");
    box.style.cssText = "max-width:680px;margin:2rem auto;border-color:var(--danger-500);";

    const title = document.createElement("h2");
    title.textContent = "⚠️ Không thể đọc dữ liệu cục bộ (LocalStorage)";

    const msg = document.createElement("p");
    msg.textContent =
      (error && error.message) ||
      "Dữ liệu trình duyệt hiện đang bị hỏng định dạng. Hệ thống không tự động xóa dữ liệu để bảo vệ thay đổi của bạn.";

    const actions = document.createElement("div");
    actions.style.cssText = "display:flex;flex-wrap:wrap;gap:0.6rem;margin-top:1rem;";

    const btnBackup = document.createElement("button");
    btnBackup.type = "button";
    btnBackup.className = "btn btn-secondary";
    btnBackup.textContent = "📥 Tải bản sao dữ liệu thô";
    btnBackup.addEventListener("click", () => {
      try {
        const raw = localStorage.getItem("tinhocportal_db_v1") || "";
        const blob = new Blob([raw], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "tinhocportal-localstorage-backup.txt";
        a.click();
        URL.revokeObjectURL(url);
      } catch (e) {
        console.error("Không thể tải bản sao dữ liệu:", e);
      }
    });

    const btnReset = document.createElement("button");
    btnReset.type = "button";
    btnReset.className = "btn btn-danger";
    btnReset.textContent = "↻ Khôi phục dữ liệu mẫu db.json";
    btnReset.addEventListener("click", () => {
      if (
        typeof window.confirm === "function" &&
        !window.confirm("Bạn chắc chắn muốn khôi phục dữ liệu mẫu db.json? Dữ liệu lỗi hiện tại sẽ bị thay thế.")
      ) {
        return;
      }
      try {
        window.THP?.api?.reset?.();
        window.location.reload?.();
      } catch (e) {
        console.error("Không thể khôi phục dữ liệu mẫu:", e);
      }
    });

    actions.append(btnBackup, btnReset);
    box.append(title, msg, actions);
    main.prepend(box);
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (!window.THP || !window.THP.ui) return;
    let mounted = false;
    try {
      mounted = window.THP.ui.mountShell();
    } catch (err) {
      console.error("Shell mount error:", err);
      renderRecoveryBanner(err);
      return;
    }
    if (!mounted) return;
    const pageKey = document.body.dataset.page;
    if (pageKey && window.THP.pages && typeof window.THP.pages[pageKey] === "function") {
      try {
        window.THP.pages[pageKey]();
      } catch (err) {
        console.error("Page controller error:", pageKey, err);
      }
    }
  });
})();
