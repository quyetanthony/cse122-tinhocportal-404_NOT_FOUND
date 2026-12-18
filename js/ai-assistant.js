(function () {
  window.THP = window.THP || {};

  function summarizePractice(practice) {
    if (!practice) return "";
    const esc = window.THP.ui.escapeHtml;
    const steps = practice.steps || [];
    return `
      <div class="alert alert-info">
        <span>&#10024;</span>
        <div>
          <strong>AI T\u00f3m t\u1eaft nhanh (${esc(practice.software)}): ${esc(practice.title)}</strong>
          <div style="margin-top:4px;font-size:0.88rem;">
            B\u00e0i g\u1ed3m <strong>${steps.length} b\u01b0\u1edbc</strong> thao t\u00e1c tr\u00ean thanh Ribbon (${steps.map((s) => esc(s.tab)).join(" &#8594; ")}).
            M\u1ee5c ti\u00eau: ${esc(practice.expectedResult || "Ho\u00e0n th\u00e0nh \u0111\u00fang tr\u00ecnh t\u1ef1 thao t\u00e1c ph\u1ea7n m\u1ec1m.")}
          </div>
        </div>
      </div>`;
  }

  function adviseStep(query, practice) {
    const esc = window.THP.ui.escapeHtml;
    const q = (query || "").toLowerCase();
    let tip = "M\u1edf tab t\u01b0\u01a1ng \u1ee9ng tr\u00ean thanh Ribbon v\u00e0 quan s\u00e1t n\u00fat \u0111ang ph\u00e1t s\u00e1ng (g\u1ee3i \u00fd v\u00f2ng s\u00e1ng).";
    if (q.includes("b\u1ea3ng") || q.includes("table")) tip = "V\u00e0o tab <strong>Insert</strong> &#8594; ch\u1ecdn <strong>Ch\u00e8n B\u1ea3ng (Table)</strong> (ph\u00edm t\u1eaft <code>Alt+N+T</code>).";
    else if (q.includes("m\u1ee5c l\u1ee5c") || q.includes("toc")) tip = "V\u00e0o tab <strong>References</strong> &#8594; ch\u1ecdn <strong>M\u1ee5c l\u1ee5c t\u1ef1 \u0111\u1ed9ng (TOC)</strong> (<code>Alt+S+T</code>).";
    else if (q.includes("vlookup")) tip = "V\u00e0o tab <strong>Formulas</strong> &#8594; ch\u1ecdn <strong>H\u00e0m VLOOKUP</strong> \u0111\u1ec3 d\u00f2 t\u00ecm m\u1ee9c h\u1ecdc b\u1ed5ng theo x\u1ebfp lo\u1ea1i.";
    else if (q.includes("if")) tip = "V\u00e0o tab <strong>Formulas</strong> &#8594; ch\u1ecdn <strong>H\u00e0m IF x\u1ebfp lo\u1ea1i</strong> \u0111\u1ec3 ki\u1ec3m tra \u0111i\u1ec1u ki\u1ec7n \u0110\u1ea1t/Ch\u01b0a \u0111\u1ea1t.";
    else if (q.includes("sum") || q.includes("t\u1ed5ng")) tip = "V\u00e0o tab <strong>Formulas</strong> &#8594; b\u1ea5m <strong>AutoSum (=SUM)</strong> (<code>Alt+=</code>).";
    else if (q.includes("bi\u1ec3u \u0111\u1ed3") || q.includes("chart")) tip = "V\u00e0o tab <strong>Insert</strong> &#8594; ch\u1ecdn <strong>Bi\u1ec3u \u0111\u1ed3 c\u1ed9t (Chart)</strong> (<code>Alt+F1</code>).";

    const nextSt = practice?.steps?.[0];
    const extra = nextSt ? `<div style="margin-top:4px;font-size:0.84rem;color:var(--text-secondary);">B\u00e0i hi\u1ec7n t\u1ea1i b\u1eaft \u0111\u1ea7u t\u1ea1i tab <strong>${esc(nextSt.tab)}</strong>: ${esc(nextSt.text)}</div>` : "";
    return `<div class="alert alert-success" style="margin-top:0.75rem;"><span>&#129302;</span><div><strong>G\u1ee3i \u00fd thao t\u00e1c:</strong> ${tip}${extra}</div></div>`;
  }

  function analyzeWeakness(chapters, submissions) {
    const esc = window.THP.ui.escapeHtml;
    const activeCh = (chapters || []).filter((c) => c.status !== "archived");
    const lowest = [...activeCh].sort((a, b) => (a.progress || 0) - (b.progress || 0))[0];
    const submittedCount = (submissions || []).length;
    if (!lowest) {
      return `<div><span class="ai-badge">&#10024; AI Learning Coach</span><p style="margin-top:0.5rem;">B\u1ea1n \u0111ang duy tr\u00ec ti\u1ebfn \u0111\u1ed9 h\u1ecdc t\u1eadp \u1ed5n \u0111\u1ecbnh.</p></div>`;
    }
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;">
        <div>
          <span class="ai-badge">&#10024; AI G\u1ee3i \u00fd l\u1ed9 tr\u00ecnh \u00f4n t\u1eadp</span>
          <h3 style="margin:0.45rem 0 0.25rem;">Tr\u1ecdng t\u00e2m c\u1ea7n c\u1ee7ng c\u1ed1: ${esc(lowest.code)} &#8212; ${esc(lowest.title)} (${lowest.progress || 0}%)</h3>
          <p style="margin:0;font-size:0.88rem;">B\u1ea1n \u0111\u00e3 n\u1ed9p <strong>${submittedCount}</strong> b\u00e0i th\u1ef1c h\u00e0nh. H\u00e3y xem ho\u1ea1t \u1ea3nh menu c\u1ee7a ch\u01b0\u01a1ng n\u00e0y tr\u01b0\u1edbc khi v\u00e0o m\u00f4 ph\u1ecfng Ribbon.</p>
        </div>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
          <a href="student-lesson-view.html?chapter=${esc(lowest.id)}" class="btn btn-sm btn-secondary">&#127916; H\u1ecdc b\u00e0i gi\u1ea3ng ch\u01b0\u01a1ng n\u00e0y</a>
          <a href="student-practice-do.html" class="btn btn-sm btn-primary">&#128421;&#65039; Luy\u1ec7n m\u00f4 ph\u1ecfng ngay</a>
        </div>
      </div>`;
  }

  window.THP.ai = { summarizePractice, adviseStep, analyzeWeakness };
})();