(function () {
  window.THP = window.THP || {};
  window.THP.pages = window.THP.pages || {};

  function safeList(name) {
    try {
      return window.THP.api.list(name) || [];
    } catch {
      return [];
    }
  }

  window.THP.pages["student-dashboard"] = function () {
    const chapters = safeList("chapters").filter((c) => c.status !== "archived");
    const lessons = safeList("lessons");
    const submissions = safeList("submissions");
    const attempts = safeList("quizAttempts");

    const avgProgress = chapters.length
      ? Math.round(chapters.reduce((s, c) => s + (Number(c.progress) || 0), 0) / chapters.length)
      : 0;
    const avgQuiz = attempts.length
      ? (attempts.reduce((s, a) => s + (Number(a.score) || 0), 0) / attempts.length).toFixed(1)
      : "8.5";

    const kpiEl = document.getElementById("student-kpis");
    if (kpiEl) {
      kpiEl.innerHTML = `
        <div class="card"><div class="text-muted" style="font-size:0.82rem;">Ti\u1ebfn \u0111\u1ed9 ch\u01b0\u01a1ng tr\u00ecnh</div><div style="font-size:1.65rem;font-weight:800;color:var(--primary-600);margin-top:4px;">${avgProgress}%</div><div class="text-muted" style="font-size:0.78rem;">${chapters.length} ch\u01b0\u01a1ng h\u1ecdc CSE122</div></div>
        <div class="card"><div class="text-muted" style="font-size:0.82rem;">B\u00e0i gi\u1ea3ng l\u00fd thuy\u1ebft</div><div style="font-size:1.65rem;font-weight:800;margin-top:4px;">${lessons.length}</div><div class="text-muted" style="font-size:0.78rem;">K\u00e8m ho\u1ea1t \u1ea3nh ph\u00edm t\u1eaft</div></div>
        <div class="card"><div class="text-muted" style="font-size:0.82rem;">B\u00e0i th\u1ef1c h\u00e0nh \u0111\u00e3 n\u1ed9p</div><div style="font-size:1.65rem;font-weight:800;color:#16a34a;margin-top:4px;">${submissions.length}</div><div class="text-muted" style="font-size:0.78rem;">M\u00f4 ph\u1ecfng Word/Excel/PPT</div></div>
        <div class="card"><div class="text-muted" style="font-size:0.82rem;">\u0110i\u1ec3m tr\u1eafc nghi\u1ec7m TB</div><div style="font-size:1.65rem;font-weight:800;margin-top:4px;">${avgQuiz}/10</div><div class="text-muted" style="font-size:0.78rem;">${attempts.length} l\u01b0\u1ee3t l\u00e0m b\u00e0i</div></div>
      `;
    }

    const mmRoot = document.getElementById("student-mindmap-root");
    if (mmRoot && window.THP.modules?.mountMindmap) {
      window.THP.modules.mountMindmap(mmRoot);
    }

    const aiWeakEl = document.getElementById("student-ai-weakness");
    if (aiWeakEl) {
      aiWeakEl.innerHTML = window.THP.ai?.analyzeWeakness
        ? window.THP.ai.analyzeWeakness(chapters, submissions)
        : `<div><span class="ai-badge">&#10024; AI Coach</span><p style="margin-top:0.5rem;">H\u00e3y xem ho\u1ea1t \u1ea3nh menu v\u00e0 luy\u1ec7n m\u00f4 ph\u1ecfng Ribbon \u0111\u1ec3 c\u1ee7ng c\u1ed1 k\u1ef9 n\u0103ng.</p></div>`;
    }
  };

  function defaultSpotlightSteps(sw) {
    if (sw === "Excel") {
      return [
        { menu: "Tab Formulas \u2192 AutoSum", keys: ["Alt", "="], desc: "T\u1ef1 \u0111\u1ed9ng ch\u00e8n h\u00e0m =SUM() t\u00ednh t\u1ed5ng d\u1ea3i \u00f4 \u0111ang ch\u1ecdn." },
        { menu: "Tab Data \u2192 Filter", keys: ["Ctrl", "Shift", "L"], desc: "B\u1eadt b\u1ed9 l\u1ecdc nhanh tr\u00ean d\u00f2ng ti\u00eau \u0111\u1ec1 b\u1ea3ng t\u00ednh." },
        { menu: "Tab Insert \u2192 Chart", keys: ["Alt", "F1"], desc: "T\u1ea1o nhanh bi\u1ec3u \u0111\u1ed3 c\u1ed9t tr\u1ef1c quan t\u1eeb v\u00f9ng d\u1eef li\u1ec7u." },
      ];
    }
    if (sw === "PowerPoint") {
      return [
        { menu: "Tab Home \u2192 New Slide", keys: ["Ctrl", "M"], desc: "Th\u00eam nhanh m\u1ed9t trang tr\u00ecnh chi\u1ebfu m\u1edbi theo b\u1ed1 c\u1ee5c hi\u1ec7n t\u1ea1i." },
        { menu: "Tab Slide Show \u2192 From Beginning", keys: ["F5"], desc: "B\u1eaft \u0111\u1ea7u tr\u00ecnh chi\u1ebfu to\u00e0n m\u00e0n h\u00ecnh t\u1eeb slide \u0111\u1ea7u ti\u00ean." },
      ];
    }
    return [
      { menu: "Tab Home \u2192 Bold & Center", keys: ["Ctrl", "B"], desc: "\u0110\u1ecbnh d\u1ea1ng ch\u1eef in \u0111\u1eadm cho ti\u00eau \u0111\u1ec1 v\u0103n b\u1ea3n chu\u1ea9n h\u00e0nh ch\u00ednh." },
      { menu: "Tab Home \u2192 Justify", keys: ["Ctrl", "J"], desc: "C\u0103n \u0111\u1ec1u hai l\u1ec1 \u0111o\u1ea1n v\u0103n b\u1ea3n b\u00e1o c\u00e1o." },
      { menu: "Tab References \u2192 Table of Contents", keys: ["Alt", "S", "T"], desc: "Ch\u00e8n m\u1ee5c l\u1ee5c t\u1ef1 \u0111\u1ed9ng t\u1eeb c\u00e1c Heading." },
    ];
  }

  window.THP.pages["student-lesson-view"] = function () {
    const esc = window.THP.ui.escapeHtml;
    const lessons = safeList("lessons").filter((l) => l.status !== "archived");
    const listEl = document.getElementById("lesson-sidebar-list");
    const detailEl = document.getElementById("lesson-detail-root");
    if (!listEl || !detailEl) return;

    if (!lessons.length) {
      detailEl.innerHTML = window.THP.ui.renderStatePlaceholder("empty");
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const qChapter = params.get("chapter");
    const qId = params.get("id");
    let current =
      lessons.find((l) => String(l.id) === String(qId)) ||
      lessons.find((l) => String(l.chapterId) === String(qChapter)) ||
      lessons[0];

    function renderLesson() {
      listEl.innerHTML = lessons
        .map(
          (l) => `
          <button class="card mb-1" data-lesson-id="${esc(l.id)}" style="width:100%;text-align:left;cursor:pointer;border-color:${l.id === current.id ? "var(--primary-500)" : "var(--border-color)"};background:${l.id === current.id ? "var(--bg-subtle)" : "var(--bg-surface)"};">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
              ${window.THP.ui.softwareBadge(l.software)}
              <span class="text-muted" style="font-size:0.75rem;">${esc(l.duration || "15 ph\u00fat")}</span>
            </div>
            <div style="font-weight:700;font-size:0.88rem;">${esc(l.title)}</div>
          </button>`
        )
        .join("");

      listEl.querySelectorAll("[data-lesson-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          current = lessons.find((x) => String(x.id) === btn.dataset.lessonId) || current;
          renderLesson();
        });
      });

      const steps = Array.isArray(current.spotlightSteps) && current.spotlightSteps.length
        ? current.spotlightSteps
        : defaultSpotlightSteps(current.software);

      detailEl.innerHTML = `
        <div class="card mb-2">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.5rem;">
            ${window.THP.ui.softwareBadge(current.software)}
            <span class="text-muted" style="font-size:0.82rem;">Th\u1eddi l\u01b0\u1ee3ng: ${esc(current.duration || "15 ph\u00fat")}</span>
          </div>
          <h2 style="margin-bottom:0.5rem;">${esc(current.title)}</h2>
          <p style="line-height:1.65;">${esc(current.summary || current.content || "N\u1ed9i dung l\u00fd thuy\u1ebft tr\u1ecdng t\u00e2m k\u00e8m h\u01b0\u1edbng d\u1eabn thao t\u00e1c Ribbon v\u00e0 ph\u00edm t\u1eaft nhanh.")}</p>
          <div style="margin-top:0.85rem;display:flex;gap:0.5rem;flex-wrap:wrap;">
            <a href="student-practice-do.html" class="btn btn-sm btn-primary">&#128421;&#65039; Chuy\u1ec3n sang Th\u1ef1c h\u00e0nh m\u00f4 ph\u1ecfng</a>
            <a href="student-quiz.html" class="btn btn-sm btn-outline">&#9889; L\u00e0m tr\u1eafc nghi\u1ec7m c\u1ee7ng c\u1ed1</a>
          </div>
        </div>
        <div id="lesson-spotlight-player"></div>
      `;

      const spEl = document.getElementById("lesson-spotlight-player");
      if (spEl && window.THP.modules?.mountSpotlight) {
        window.THP.modules.mountSpotlight(spEl, steps);
      }
    }

    renderLesson();
  };

  window.THP.pages["student-practice-do"] = function () {
    const esc = window.THP.ui.escapeHtml;
    const practices = safeList("practices").filter((p) => p.status !== "archived");
    const selector = document.getElementById("practice-selector");
    const simRoot = document.getElementById("practice-simulator-root");
    const summaryOut = document.getElementById("ai-summary-output");
    const advisorOut = document.getElementById("ai-advisor-output");
    if (!selector || !simRoot) return;

    if (!practices.length) {
      simRoot.innerHTML = window.THP.ui.renderStatePlaceholder("empty");
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const qId = params.get("id");
    let current = practices.find((p) => String(p.id) === String(qId)) || practices[0];

    selector.innerHTML = practices
      .map((p) => `<option value="${esc(p.id)}" ${p.id === current.id ? "selected" : ""}>[${esc(p.software)}] ${esc(p.title)}</option>`)
      .join("");

    function mountCurrent() {
      if (summaryOut) summaryOut.innerHTML = "";
      if (window.THP.modules?.mountSimulator) {
        window.THP.modules.mountSimulator(simRoot, current);
      }
    }

    selector.addEventListener("change", () => {
      current = practices.find((p) => String(p.id) === selector.value) || practices[0];
      mountCurrent();
    });

    const btnSum = document.getElementById("btn-ai-summarize");
    if (btnSum && summaryOut && window.THP.ai?.summarizePractice) {
      btnSum.addEventListener("click", () => {
        summaryOut.innerHTML = window.THP.ai.summarizePractice(current);
      });
    }

    const advForm = document.getElementById("ai-advisor-form");
    const advInput = document.getElementById("ai-advisor-input");
    if (advForm && advInput && advisorOut && window.THP.ai?.adviseStep) {
      advForm.addEventListener("submit", (e) => {
        e.preventDefault();
        advisorOut.innerHTML = window.THP.ai.adviseStep(advInput.value, current);
      });
    }

    const btnErr = document.getElementById("btn-ai-sim-err");
    if (btnErr && advisorOut) {
      btnErr.addEventListener("click", () => {
        advisorOut.innerHTML = `
          <div class="alert alert-warning" style="margin-top:0.75rem;">
            <span>&#9888;&#65039;</span>
            <div>
              <strong>AI Step Advisor t\u1ea1m qu\u00e1 t\u1ea3i (M\u00f4 ph\u1ecfng tr\u1ea1ng th\u00e1i l\u1ed7i):</strong> Kh\u00f4ng th\u1ec3 ph\u1ea3n h\u1ed3i trong 3s.
              <button type="button" class="btn btn-sm btn-primary" style="margin-left:8px;" id="btn-ai-retry-now">&#8635; Th\u1eed l\u1ea1i</button>
            </div>
          </div>`;
        const retry = document.getElementById("btn-ai-retry-now");
        if (retry && window.THP.ai?.adviseStep) {
          retry.addEventListener("click", () => {
            advisorOut.innerHTML = window.THP.ai.adviseStep(advInput?.value || "", current);
          });
        }
      });
    }

    mountCurrent();
  };
})();