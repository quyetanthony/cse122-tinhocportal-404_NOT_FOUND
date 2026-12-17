/**
 * Cách 2 (Mục 11): Hoạt ảnh hướng dẫn Menu & Tổ hợp phím (Spotlight Player)
 * Used in student-lesson-view.html
 */
(function () {
  window.THP = window.THP || {};
  window.THP.modules = window.THP.modules || {};

  function mountSpotlight(rootEl, steps) {
    if (!rootEl) return;
    if (!Array.isArray(steps) || !steps.length) {
      rootEl.innerHTML = `<div class="state-box">Chưa có kịch bản hoạt ảnh menu cho bài giảng này.</div>`;
      return;
    }

    let idx = 0;
    let timer = null;
    let playing = true;

    function stop() {
      if (timer) clearInterval(timer);
      timer = null;
    }

    function start() {
      stop();
      timer = setInterval(() => {
        idx = (idx + 1) % steps.length;
        render();
      }, 2800);
    }

    function render() {
      const cur = steps[idx];
      rootEl.innerHTML = `
        <div class="spotlight-stage">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.85rem;">
            <div>
              <span class="badge badge-primary">✨ Cách 2 · Hoạt ảnh hướng dẫn Menu &amp; Phím tắt</span>
              <span class="text-muted" style="font-size:0.82rem;margin-left:0.5rem;">Bước ${idx + 1}/${steps.length}</span>
            </div>
            <div style="display:flex;gap:0.4rem;">
              <button class="btn btn-sm btn-secondary" data-sp-prev>◀ Trước</button>
              <button class="btn btn-sm btn-primary" data-sp-toggle>${playing ? "⏸ Tạm dừng" : "▶ Phát tự động"}</button>
              <button class="btn btn-sm btn-secondary" data-sp-next>Tiếp ▶</button>
            </div>
          </div>

          <div class="spotlight-ribbon">
            ${steps
              .map(
                (st, i) => `
              <button class="spotlight-node ${i === idx ? "focused" : ""}" data-sp-idx="${i}">
                <div style="font-size:0.72rem;color:var(--text-muted);margin-bottom:4px;">Bước ${i + 1}</div>
                <div>${window.THP.ui.escapeHtml(st.menu)}</div>
              </button>`
              )
              .join("")}
          </div>

          <div class="keycap-stage">
            <span style="font-weight:700;font-size:0.88rem;">Tổ hợp phím nhanh:</span>
            ${(cur.keys || [])
              .map((k, ki) => `${ki > 0 ? "<span>+</span>" : ""}<kbd class="keycap-lg">${window.THP.ui.escapeHtml(k)}</kbd>`)
              .join("")}
            <span style="width:100%;text-align:center;font-size:0.9rem;color:var(--text-secondary);margin-top:0.35rem;">
              <strong>${window.THP.ui.escapeHtml(cur.menu)}:</strong> ${window.THP.ui.escapeHtml(cur.desc)}
            </span>
          </div>
        </div>
      `;

      rootEl.querySelector("[data-sp-prev]").addEventListener("click", () => {
        idx = (idx - 1 + steps.length) % steps.length;
        render();
      });
      rootEl.querySelector("[data-sp-next]").addEventListener("click", () => {
        idx = (idx + 1) % steps.length;
        render();
      });
      rootEl.querySelector("[data-sp-toggle]").addEventListener("click", () => {
        playing = !playing;
        if (playing) start();
        else stop();
        render();
      });
      rootEl.querySelectorAll("[data-sp-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          idx = Number(btn.dataset.spIdx);
          render();
        });
      });
    }

    render();
    start();
  }

  window.THP.modules.mountSpotlight = mountSpotlight;
})();
