(function () {
  window.THP = window.THP || {};

  function summarizePractice(practice) {
    if (!practice) return "";
    const esc = window.THP.ui.escapeHtml;
    const steps = practice.steps || [];
    const tabsText = steps
      .map((s) => esc(s.tab || "Thao tác"))
      .join(" &#8594; ");
    return `
      <div class="alert alert-info">
        <span>&#10024;</span>
        <div>
          <strong>AI Tóm tắt nhanh (${esc(practice.software || "Phần mềm")}): ${esc(practice.title)}</strong>
          <div style="margin-top:4px;font-size:0.88rem;">
            Bài gồm <strong>${steps.length} bước</strong> thao tác (${tabsText || "từng bước"}).
            Mục tiêu: ${esc(practice.expectedResult || "Hoàn thành đúng trình tự thao tác phần mềm.")}
          </div>
        </div>
      </div>`;
  }

  function adviseStep(query, practice) {
    const esc = window.THP.ui.escapeHtml;
    const q = (query || "").toLowerCase();
    let tip = "Mở tab tương ứng trên thanh Ribbon và quan sát nút đang phát sáng (gợi ý vòng sáng).";
    if (q.includes("bảng") || q.includes("table")) tip = "Vào tab <strong>Insert</strong> &#8594; chọn <strong>Chèn Bảng (Table)</strong> (phím tắt <code>Alt+N+T</code>).";
    else if (q.includes("mục lục") || q.includes("toc")) tip = "Vào tab <strong>References</strong> &#8594; chọn <strong>Mục lục tự động (TOC)</strong> (<code>Alt+S+T</code>).";
    else if (q.includes("vlookup")) tip = "Vào tab <strong>Formulas</strong> &#8594; chọn <strong>Hàm VLOOKUP</strong> để dò tìm mức học bổng theo xếp loại.";
    else if (q.includes("if")) tip = "Vào tab <strong>Formulas</strong> &#8594; chọn <strong>Hàm IF xếp loại</strong> để kiểm tra điều kiện Đạt/Chưa đạt.";
    else if (q.includes("sum") || q.includes("tổng")) tip = "Vào tab <strong>Formulas</strong> &#8594; bấm <strong>AutoSum (=SUM)</strong> (<code>Alt+=</code>).";
    else if (q.includes("biểu đồ") || q.includes("chart")) tip = "Vào tab <strong>Insert</strong> &#8594; chọn <strong>Biểu đồ cột (Chart)</strong> (<code>Alt+F1</code>).";

    const nextSt = practice?.steps?.[0];
    const extra = nextSt
      ? `<div style="margin-top:4px;font-size:0.84rem;color:var(--text-secondary);">Bài hiện tại bắt đầu tại tab <strong>${esc(nextSt.tab || "Home")}</strong>: ${esc(nextSt.text)}</div>`
      : "";
    return `<div class="alert alert-success" style="margin-top:0.75rem;"><span>&#129302;</span><div><strong>Gợi ý thao tác:</strong> ${tip}${extra}</div></div>`;
  }

  function analyzeWeakness(chapters, submissions) {
    const esc = window.THP.ui.escapeHtml;
    const activeCh = (chapters || []).filter((c) => c.status !== "archived");
    const lowest = [...activeCh].sort((a, b) => (Number(a.progress) || 0) - (Number(b.progress) || 0))[0];
    const submittedCount = (submissions || []).length;
    if (!lowest) {
      return `<div><span class="ai-badge">&#10024; AI Learning Coach</span><p style="margin-top:0.5rem;">Bạn đang duy trì tiến độ học tập ổn định.</p></div>`;
    }
    const chLabel = lowest.code || `Chương ${lowest.order || 1}`;
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;">
        <div>
          <span class="ai-badge">&#10024; AI Gợi ý lộ trình ôn tập</span>
          <h3 style="margin:0.45rem 0 0.25rem;">Trọng tâm cần củng cố: ${esc(chLabel)} &#8212; ${esc(lowest.title)} (${Number(lowest.progress) || 0}%)</h3>
          <p style="margin:0;font-size:0.88rem;">Bạn đã nộp <strong>${submittedCount}</strong> bài thực hành. Hãy xem hoạt ảnh menu của chương này trước khi vào mô phỏng Ribbon.</p>
        </div>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
          <a href="student-lesson-view.html?chapter=${esc(lowest.id)}" class="btn btn-sm btn-secondary">&#127916; Học bài giảng chương này</a>
          <a href="student-practice-do.html?chapter=${esc(lowest.id)}" class="btn btn-sm btn-primary">&#128421;&#65039; Luyện mô phỏng ngay</a>
        </div>
      </div>`;
  }

  window.THP.ai = { summarizePractice, adviseStep, analyzeWeakness };
})();
