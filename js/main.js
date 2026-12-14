/**
 * TinHocPortal Main Entrypoint
 */
(function () {
  document.addEventListener("DOMContentLoaded", () => {
    if (!window.THP || !window.THP.ui) return;
    const mounted = window.THP.ui.mountShell();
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
