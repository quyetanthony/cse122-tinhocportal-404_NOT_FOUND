/**
 * TinHocPortal - Visitor Pages Controller (SV1 - TASK-05)
 * Khớp 100% với THP.api, THP.ui và THP.modules.mountSimulator
 */
(function () {
  "use strict";

  const THP = (window.THP = window.THP || {});
  THP.pages = THP.pages || {};

  const FB_STORAGE_KEY = "tinhocportal_topic_feedbacks_v1";
  const DEFAULT_FEEDBACKS = [
    {
      id: "fb-01",
      name: "Nguyễn Minh Quân",
      email: "quan.nm@st.tlu.edu.vn",
      software: "Excel",
      topic: "Mô phỏng hàm COUNTIFS kết hợp VLOOKUP trong bảng điểm",
      detail: "Em thường nhầm thứ tự vùng điều kiện và địa chỉ tuyệt đối khi kéo công thức.",
      votes: 18,
      status: "approved",
      createdAt: "2026-12-13",
    },
    {
      id: "fb-02",
      name: "Trần Thị Lan Anh",
      email: "lananh@st.tlu.edu.vn",
      software: "Word",
      topic: "Ngắt Section Break để đánh số trang khác nhau giữa bìa và nội dung",
      detail: "Mong có bài thực hành từng bước trên thanh Ribbon Layout > Breaks.",
      votes: 14,
      status: "pending",
      createdAt: "2026-12-14",
    },
    {
      id: "fb-03",
      name: "Lê Hoàng Nam",
      email: "nam.lh@st.tlu.edu.vn",
      software: "PowerPoint",
      topic: "Thiết lập Slide Master và hiệu ứng chuyển cảnh mượt",
      detail: "Bổ sung bài thực hành chèn logo đồng bộ cho toàn bộ bài thuyết trình.",
      votes: 9,
      status: "approved",
      createdAt: "2026-12-15",
    },
  ];

  function inferSoftware(item) {
    if (item && item.software) return item.software;
    const raw = String(item?.title || item?.id || "").toLowerCase();
    if (raw.includes("word") || raw.includes("ch01")) return "Word";
    if (raw.includes("excel") || raw.includes("ch02")) return "Excel";
    if (raw.includes("powerpoint") || raw.includes("ppt") || raw.includes("ch03")) return "PowerPoint";
    if (raw.includes("hệ điều hành") || raw.includes("windows") || raw.includes("ch04")) return "Windows";
    if (raw.includes("an toàn") || raw.includes("mạng") || raw.includes("ch05")) return "Security";
    if (raw.includes("thuật toán") || raw.includes("ch06")) return "Algorithm";
    return "Word";
  }

  THP.pages["visitor-course-overview"] = function () {
    const listEl = document.getElementById("course-list");
    const searchEl = document.getElementById("course-search");
    const swEl = document.getElementById("course-sw");
    if (!listEl) return;

    const esc = THP.ui.escapeHtml;

    function render() {
      const chapters = [...(THP.api.list("chapters") || [])].sort(
        (a, b) => (a.order || 0) - (b.order || 0)
      );
      const lessons = THP.api.list("lessons") || [];
      const practices = THP.api.list("practices") || [];

      const q = (searchEl?.value || "").trim().toLowerCase();
      const swFilter = swEl?.value || "ALL";

      const enriched = chapters.map((ch, idx) => {
        const sw = inferSoftware(ch);
        const chLessons = lessons.filter((l) => String(l.chapterId) === String(ch.id));
        const chPractices = practices.filter((p) => String(p.chapterId) === String(ch.id));
        return {
          ...ch,
          order: ch.order || idx + 1,
          software: sw,
          lessons: chLessons,
          practices: chPractices,
        };
      });

      const filtered = enriched.filter((ch) => {
        const matchSw = swFilter === "ALL" || ch.software.toLowerCase() === swFilter.toLowerCase();
        const text = [
          ch.title,
          ch.software,
          ...ch.lessons.map((l) => `${l.title} ${l.content || ""}`),
        ]
          .join(" ")
          .toLowerCase();
        const matchQ = !q || text.includes(q);
        return matchSw && matchQ;
      });

      if (filtered.length === 0) {
        listEl.innerHTML = THP.ui.renderStatePlaceholder("empty");
        const resetBtn = listEl.querySelector("[data-state-reset]");
        if (resetBtn) {
          resetBtn.addEventListener("click", () => {
            if (searchEl) searchEl.value = "";
            if (swEl) swEl.value = "ALL";
            render();
          });
        }
        return;
      }

      listEl.innerHTML = `
        <div class="grid grid-3">
          ${filtered
            .map(
              (ch) => `
            <article class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:0.85rem;">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;margin-bottom:0.6rem;">
                  ${THP.ui.softwareBadge(ch.software)}
                  <span class="text-muted" style="font-size:0.8rem;">Chương ${esc(ch.order)} • ${ch.lessons.length} bài</span>
                </div>
                <h3 style="margin-bottom:0.5rem;">${esc(ch.title)}</h3>
                ${
                  ch.lessons.length
                    ? `<ul style="padding-left:1.15rem;margin:0;font-size:0.88rem;display:flex;flex-direction:column;gap:0.35rem;">
                        ${ch.lessons
                          .map(
                            (ls) =>
                              `<li><strong>${esc(ls.title)}:</strong> <span class="text-muted">${esc(ls.content || "")}</span></li>`
                          )
                          .join("")}
                      </ul>`
                    : `<p class="text-muted" style="font-size:0.88rem;">Nội dung chuẩn học phần Tin học đại cương CSE122.</p>`
                }
              </div>
              <div style="display:flex;gap:0.5rem;flex-wrap:wrap;padding-top:0.5rem;border-top:1px solid var(--border-color);">
                <a href="visitor-practice-preview.html?sw=${encodeURIComponent(ch.software)}" class="btn btn-primary btn-sm">
                  Thử thực hành (${ch.practices.length})
                </a>
                <a href="student-lesson-view.html?chapterId=${encodeURIComponent(ch.id)}" class="btn btn-secondary btn-sm">
                  Xem bài giảng
                </a>
              </div>
            </article>`
            )
            .join("")}
        </div>
      `;
    }

    searchEl?.addEventListener("input", render);
    swEl?.addEventListener("change", render);
    THP.ui.attachStateControls("course-list", render);
    render();
  };

  THP.pages["visitor-practice-preview"] = function () {
    const selectEl = document.getElementById("preview-practice-select");
    const rootEl = document.getElementById("preview-simulator-root");
    if (!selectEl || !rootEl) return;

    const esc = THP.ui.escapeHtml;
    const practices = THP.api.list("practices") || [];

    if (practices.length === 0) {
      rootEl.innerHTML = THP.ui.renderStatePlaceholder("empty");
      return;
    }

    selectEl.innerHTML = practices
      .map(
        (p) =>
          `<option value="${esc(p.id)}">[${esc(p.software || "Word")}] ${esc(p.title)}</option>`
      )
      .join("");

    const params = new URLSearchParams(window.location.search);
    const swParam = params.get("sw");
    if (swParam) {
      const found = practices.find(
        (p) => String(p.software || "").toLowerCase() === swParam.toLowerCase()
      );
      if (found) selectEl.value = found.id;
    }

    function mountSelected() {
      const current =
        practices.find((p) => String(p.id) === String(selectEl.value)) || practices[0];
      if (THP.modules && typeof THP.modules.mountSimulator === "function") {
        THP.modules.mountSimulator(rootEl, current, { previewOnly: true });
      } else {
        rootEl.innerHTML = `
          <div class="alert alert-warning">
            <span>⚠️</span>
            <div>Không tải được module mô phỏng <code>js/modules/simulator.js</code>. Vui lòng kiểm tra đường dẫn thư mục.</div>
          </div>`;
      }
    }

    selectEl.addEventListener("change", mountSelected);
    mountSelected();
  };

  THP.pages["visitor-topic-feedback"] = function () {
    const listEl = document.getElementById("feedback-list");
    const formEl = document.getElementById("feedback-form");
    if (!listEl || !formEl) return;

    const esc = THP.ui.escapeHtml;

    function loadFeedbacks() {
      try {
        const raw = localStorage.getItem(FB_STORAGE_KEY);
        if (!raw) {
          localStorage.setItem(FB_STORAGE_KEY, JSON.stringify(DEFAULT_FEEDBACKS));
          return [...DEFAULT_FEEDBACKS];
        }
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [...DEFAULT_FEEDBACKS];
      } catch {
        return [...DEFAULT_FEEDBACKS];
      }
    }

    function saveFeedbacks(items) {
      localStorage.setItem(FB_STORAGE_KEY, JSON.stringify(items));
    }

    function renderList() {
      const items = loadFeedbacks();
      if (items.length === 0) {
        listEl.innerHTML = THP.ui.renderStatePlaceholder("empty");
        return;
      }

      listEl.innerHTML = items
        .map(
          (item) => `
          <article class="card mb-2">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:1rem;flex-wrap:wrap;">
              <div style="flex:1;min-width:220px;">
                <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.45rem;">
                  ${THP.ui.softwareBadge(item.software)}
                  ${THP.ui.statusBadge(item.status || "pending")}
                </div>
                <h3 style="margin-bottom:0.35rem;">${esc(item.topic)}</h3>
                <p style="font-size:0.9rem;margin-bottom:0.5rem;">${esc(item.detail)}</p>
                <div class="text-muted" style="font-size:0.8rem;">
                  Đề xuất bởi <strong>${esc(item.name)}</strong> • ${THP.ui.formatDate(item.createdAt)}
                </div>
              </div>
              <button type="button" class="btn btn-secondary btn-sm" data-vote-id="${esc(item.id)}">
                ▲ Bình chọn (${Number(item.votes) || 0})
              </button>
            </div>
          </article>`
        )
        .join("");

      listEl.querySelectorAll("[data-vote-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.voteId;
          const all = loadFeedbacks();
          const target = all.find((x) => String(x.id) === String(id));
          if (!target) return;
          target.votes = (Number(target.votes) || 0) + 1;
          saveFeedbacks(all);
          THP.ui.toast(`Đã bình chọn cho "${target.topic}"!`, "info");
          renderList();
        });
      });
    }

    formEl.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameInput = document.getElementById("fb-name");
      const emailInput = document.getElementById("fb-email");
      const swInput = document.getElementById("fb-sw");
      const topicInput = document.getElementById("fb-topic");
      const detailInput = document.getElementById("fb-detail");

      const name = nameInput?.value.trim() || "";
      const email = emailInput?.value.trim() || "";
      const software = swInput?.value || "Word";
      const topic = topicInput?.value.trim() || "";
      const detail = detailInput?.value.trim() || "";

      let valid = true;
      THP.ui.setFieldError(nameInput, name ? "" : "Vui lòng nhập họ tên của bạn.");
      if (!name) valid = false;

      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      THP.ui.setFieldError(
        emailInput,
        !email ? "Vui lòng nhập email liên hệ." : emailOk ? "" : "Email chưa đúng định dạng."
      );
      if (!email || !emailOk) valid = false;

      THP.ui.setFieldError(topicInput, topic ? "" : "Vui lòng nhập tên chủ đề đề xuất.");
      if (!topic) valid = false;

      THP.ui.setFieldError(detailInput, detail ? "" : "Vui lòng mô tả ngắn gọn nội dung cần bổ sung.");
      if (!detail) valid = false;

      if (!valid) {
        THP.ui.toast("Vui lòng kiểm tra lại các trường thông tin bắt buộc.", "warning");
        return;
      }

      const all = loadFeedbacks();
      const record = {
        id: "fb-" + Date.now(),
        name,
        email,
        software,
        topic,
        detail,
        votes: 1,
        status: "pending",
        createdAt: new Date().toISOString().slice(0, 10),
      };
      all.unshift(record);
      saveFeedbacks(all);

      try {
        THP.api.logAction("SUBMIT_TOPIC_FEEDBACK", record.id, `${name} đề xuất: ${topic} (${software})`);
      } catch {}

      formEl.reset();
      THP.ui.toast("Đã gửi góp ý chủ đề thành công! Cảm ơn đóng góp của bạn.", "success");
      renderList();
    });

    THP.ui.attachStateControls("feedback-list", renderList);
    renderList();
  };
})();