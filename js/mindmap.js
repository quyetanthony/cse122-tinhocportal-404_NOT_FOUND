/**
 * Cách 4 (Mục 11): Sơ đồ tư duy chương trình học (Interactive Curriculum Mindmap)
 * Used in student-dashboard.html
 */
(function () {
  window.THP = window.THP || {};
  window.THP.modules = window.THP.modules || {};

  function mountMindmap(rootEl) {
    if (!rootEl) return;
    const chapters = window.THP.api.list("chapters").filter((c) => c.status !== "archived");
    const lessons = window.THP.api.list("lessons");
    const practices = window.THP.api.list("practices");
    let selectedId = chapters[1]?.id || chapters[0]?.id;

    function render() {
      const selected = chapters.find((c) => c.id === selectedId) || chapters[0];
      const chLessons = lessons.filter((l) => l.chapterId === selected?.id);
      const chPractices = practices.filter((p) => p.chapterId === selected?.id);

      rootEl.innerHTML = `
        <div class="mindmap-wrap">
          <div class="mindmap-center">🎓 TIN HỌC ĐẠI CƯƠNG (CSE122) · 6 CHƯƠNG TRỌNG TÂM</div>
          <div class="mindmap-branches">
            ${chapters
              .map(
                (ch) => `
              <button class="mindmap-node ${ch.id === selected?.id ? "active" : ""}" data-mm-id="${ch.id}">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.45rem;">
                  ${window.THP.ui.softwareBadge(ch.software)}
                  <strong style="font-size:0.84rem;color:var(--primary-600);">${ch.progress || 0}%</strong>
                </div>
                <div style="font-weight:700;font-size:0.92rem;margin-bottom:0.4rem;">${window.THP.ui.escapeHtml(ch.code)}: ${window.THP.ui.escapeHtml(ch.title)}</div>
                <div class="progress"><div class="progress-bar" style="width:${ch.progress || 0}%"></div></div>
              </button>`
              )
              .join("")}
          </div>
          ${
            selected
              ? `<div class="card" style="width:100%;background:var(--bg-surface);">
                  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;margin-bottom:0.75rem;">
                    <div>
                      <span class="badge badge-primary">Nhánh đang chọn · ${window.THP.ui.escapeHtml(selected.code)}</span>
                      <h3 style="margin-top:0.35rem;">${window.THP.ui.escapeHtml(selected.title)}</h3>
                      <p style="margin:0;font-size:0.88rem;">${window.THP.ui.escapeHtml(selected.description)}</p>
                    </div>
                    <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
                      <a href="student-lesson-view.html?chapter=${selected.id}" class="btn btn-sm btn-secondary">🎬 Xem bài giảng (${chLessons.length})</a>
                      <a href="student-practice-do.html?id=${chPractices[0]?.id || "pr-word-1"}" class="btn btn-sm btn-primary">🖥️ Thực hành (${chPractices.length})</a>
                      <a href="student-quiz.html" class="btn btn-sm btn-outline">⚡ Trắc nghiệm</a>
                    </div>
                  </div>
                </div>`
              : ""
          }
        </div>
      `;

      rootEl.querySelectorAll("[data-mm-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          selectedId = btn.dataset.mmId;
          render();
        });
      });
    }

    render();
  }

  window.THP.modules.mountMindmap = mountMindmap;
})();
