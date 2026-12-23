/**
 * Cách 4 (Mục 11): Sơ đồ tư duy chương trình học (Interactive Curriculum Mindmap)
 * Used in student-dashboard.html
 */
(function () {
  window.THP = window.THP || {};
  window.THP.modules = window.THP.modules || {};

  function isLessonVisible(l) {
    return l && (!l.status || l.status === "published" || l.status === "active");
  }

  function isPracticeVisible(p) {
    return p && (!p.status || p.status === "active" || p.status === "published");
  }

  function inferSoftware(ch, chPractices) {
    if (ch?.software) return ch.software;
    if (Array.isArray(chPractices) && chPractices[0]?.software) return chPractices[0].software;
    const raw = `${ch?.id || ""} ${ch?.title || ""}`.toLowerCase();
    if (raw.includes("word") || raw.includes("ch01")) return "Word";
    if (raw.includes("excel") || raw.includes("ch02")) return "Excel";
    if (raw.includes("powerpoint") || raw.includes("ppt") || raw.includes("ch03")) return "PowerPoint";
    if (raw.includes("hệ điều hành") || raw.includes("windows") || raw.includes("ch04")) return "File Explorer";
    if (raw.includes("mạng") || raw.includes("an toàn") || raw.includes("ch05")) return "Chrome";
    if (raw.includes("thuật toán") || raw.includes("ch06")) return "Scratch";
    return "Word";
  }

  function mountMindmap(rootEl, options = {}) {
    if (!rootEl) return;
    const esc = window.THP.ui.escapeHtml;
    const rawChapters = Array.isArray(options.chapters)
      ? options.chapters
      : window.THP.api
          .list("chapters")
          .filter((c) => c.status !== "archived")
          .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
    const lessons = window.THP.api.list("lessons").filter(isLessonVisible);
    const practices = window.THP.api.list("practices").filter(isPracticeVisible);

    const chapters = rawChapters.map((ch, idx) => {
      const chPractices = practices.filter((p) => String(p.chapterId) === String(ch.id));
      const chLessons = lessons.filter((l) => String(l.chapterId) === String(ch.id));
      return {
        ...ch,
        code: ch.code || `Chương ${ch.order || idx + 1}`,
        software: inferSoftware(ch, chPractices),
        description:
          ch.description ||
          `Gồm ${chLessons.length} bài giảng lý thuyết và ${chPractices.length} bài thực hành mô phỏng.`,
        progress: Number(ch.progress) || 0,
      };
    });

    let selectedId = chapters[0]?.id;

    function render() {
      const selected = chapters.find((c) => String(c.id) === String(selectedId)) || chapters[0];
      const chLessons = lessons.filter((l) => String(l.chapterId) === String(selected?.id));
      const chPractices = practices.filter((p) => String(p.chapterId) === String(selected?.id));
      const practiceHref = chPractices[0]
        ? `student-practice-do.html?id=${encodeURIComponent(chPractices[0].id)}`
        : `student-practice-do.html?chapter=${encodeURIComponent(selected?.id || "")}`;

      rootEl.innerHTML = `
        <div class="mindmap-wrap">
          <div class="mindmap-center">🎓 TIN HỌC ĐẠI CƯƠNG (CSE122) · ${chapters.length} CHƯƠNG TRỌNG TÂM</div>
          <div class="mindmap-branches">
            ${chapters
              .map(
                (ch) => `
              <button class="mindmap-node ${String(ch.id) === String(selected?.id) ? "active" : ""}" data-mm-id="${esc(ch.id)}">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.45rem;">
                  ${window.THP.ui.softwareBadge(ch.software)}
                  <strong style="font-size:0.84rem;color:var(--primary-600);">${ch.progress}%</strong>
                </div>
                <div style="font-weight:700;font-size:0.92rem;margin-bottom:0.4rem;">${esc(ch.code)}: ${esc(ch.title)}</div>
                <div class="progress"><div class="progress-bar" style="width:${ch.progress}%"></div></div>
              </button>`
              )
              .join("")}
          </div>
          ${
            selected
              ? `<div class="card" style="width:100%;background:var(--bg-surface);">
                  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;margin-bottom:0.75rem;">
                    <div>
                      <span class="badge badge-primary">Nhánh đang chọn · ${esc(selected.code)}</span>
                      <h3 style="margin-top:0.35rem;">${esc(selected.title)}</h3>
                      <p style="margin:0;font-size:0.88rem;">${esc(selected.description)}</p>
                    </div>
                    <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
                      <a href="student-lesson-view.html?chapter=${encodeURIComponent(selected.id)}" class="btn btn-sm btn-secondary">🎬 Xem bài giảng (${chLessons.length})</a>
                      <a href="${practiceHref}" class="btn btn-sm btn-primary">🖥️ Thực hành (${chPractices.length})</a>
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
