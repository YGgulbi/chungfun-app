// ─── 결과 데이터 로드 ─────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
    const raw = sessionStorage.getItem("analysisResult");

    if (!raw) {
        document.getElementById("no-data").style.display = "block";
        return;
    }

    let data;
    try {
        data = JSON.parse(raw);
    } catch {
        document.getElementById("no-data").style.display = "block";
        return;
    }

    document.getElementById("result-root").style.display = "block";
    renderAll(data);
});

// ─── 전체 렌더 ───────────────────────────────────────────────────────────────
function renderAll(data) {
    renderSummary(data.summary);
    renderLoves(data.loves || []);
    renderStrengths(data.strengths || []);
    renderProjects(data.projects || []);
    renderInsight(data.insight);
}

// ─── 요약 ────────────────────────────────────────────────────────────────────
function renderSummary(summary) {
    const el = document.getElementById("result-summary");
    el.innerHTML = `
    <div class="summary-label">✦ 나를 한 줄로 표현하면</div>
    <div class="summary-text">"${escapeHtml(summary || "분석 중...")}"</div>
  `;
}

// ─── 좋아하는 일 ─────────────────────────────────────────────────────────────
function renderLoves(loves) {
    const grid = document.getElementById("loves-grid");
    if (!loves.length) { grid.innerHTML = `<p style="color:var(--text-muted)">결과가 없습니다.</p>`; return; }

    grid.innerHTML = loves.map((item, i) => `
    <div class="result-card love-card" style="animation-delay:${i * 0.1}s">
      <div style="font-size:28px;margin-bottom:8px;">${getLoveEmoji(i)}</div>
      <div class="card-title">${escapeHtml(item.title)}</div>
      <div class="card-desc">${escapeHtml(item.description)}</div>
      ${item.evidence ? `
        <div class="card-evidence">
          <span class="card-evidence-label">근거</span>
          <span>${escapeHtml(item.evidence)}</span>
        </div>
      ` : ""}
    </div>
  `).join("");
}

function getLoveEmoji(i) {
    return ["💜", "🎨", "✨"][i] || "💡";
}

// ─── 잘하는 일 ───────────────────────────────────────────────────────────────
function renderStrengths(strengths) {
    const grid = document.getElementById("strengths-grid");
    if (!strengths.length) { grid.innerHTML = `<p style="color:var(--text-muted)">결과가 없습니다.</p>`; return; }

    grid.innerHTML = strengths.map((item, i) => `
    <div class="result-card strength-card" style="animation-delay:${i * 0.1}s">
      <div style="font-size:28px;margin-bottom:8px;">${getStrengthEmoji(i)}</div>
      <div class="card-title">${escapeHtml(item.title)}</div>
      <div class="card-desc">${escapeHtml(item.description)}</div>
      ${item.evidence ? `
        <div class="card-evidence">
          <span class="card-evidence-label">근거</span>
          <span>${escapeHtml(item.evidence)}</span>
        </div>
      ` : ""}
    </div>
  `).join("");
}

function getStrengthEmoji(i) {
    return ["⚡", "🎯", "🛠️"][i] || "✦";
}

// ─── 프로젝트 ─────────────────────────────────────────────────────────────────
function renderProjects(projects) {
    const list = document.getElementById("projects-list");
    if (!projects.length) { list.innerHTML = `<p style="color:var(--text-muted)">추천 프로젝트가 없습니다.</p>`; return; }

    list.innerHTML = projects.map((proj, i) => {
        const diffClass = getDiffClass(proj.difficulty);
        const diffLabel = proj.difficulty || "-";
        const tags = (proj.tags || []).map(t => `<span class="project-tag">${escapeHtml(t)}</span>`).join("");

        return `
      <div class="project-card" style="animation-delay:${i * 0.15}s">
        <div class="project-num">${i + 1}</div>
        <div class="project-body">
          <div class="project-title">${escapeHtml(proj.title)}</div>
          <div class="project-desc">${escapeHtml(proj.description)}</div>
          <div class="project-meta">
            <span class="project-diff ${diffClass}">${diffLabel}</span>
            ${proj.timeline ? `<span class="project-timeline">⏱ ${escapeHtml(proj.timeline)}</span>` : ""}
            ${tags ? `<div class="project-tags">${tags}</div>` : ""}
          </div>
        </div>
      </div>
    `;
    }).join("");
}

function getDiffClass(difficulty) {
    if (!difficulty) return "diff-medium";
    if (difficulty.includes("쉬")) return "diff-easy";
    if (difficulty.includes("도전")) return "diff-hard";
    return "diff-medium";
}

// ─── 인사이트 ─────────────────────────────────────────────────────────────────
function renderInsight(insight) {
    const el = document.getElementById("insight-card");
    el.innerHTML = `
    <div class="insight-label">✦ MBTI가 알려주지 않는 나만의 인사이트</div>
    <div class="insight-text">${escapeHtml(insight || "")}</div>
    <div class="insight-sub">경험 데이터 기반 AI 분석 결과입니다.</div>
  `;
}

// ─── 공유하기 ─────────────────────────────────────────────────────────────────
function shareResult() {
    const raw = sessionStorage.getItem("analysisResult");
    if (!raw) return;

    const data = JSON.parse(raw);
    const text = `✨ 청펀 AI 분석 결과\n\n"${data.summary}"\n\n💜 좋아하는 일: ${(data.loves || []).map(l => l.title).join(", ")}\n⚡ 잘하는 일: ${(data.strengths || []).map(s => s.title).join(", ")}\n\n🚀 추천 프로젝트: ${(data.projects || []).map(p => p.title).join(", ")}`;

    if (navigator.share) {
        navigator.share({ title: "청펀 분석 결과", text });
    } else {
        navigator.clipboard.writeText(text).then(() => showToast("📋 결과가 클립보드에 복사됐어요!")).catch(() => showToast("공유하기를 지원하지 않는 환경이에요."));
    }
}

// ─── Toast ────────────────────────────────────────────────────────────────────
function showToast(msg) {
    let toast = document.querySelector(".toast");
    if (!toast) {
        toast = document.createElement("div");
        toast.className = "toast";
        document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2800);
}

// ─── 유틸 ────────────────────────────────────────────────────────────────────
function escapeHtml(str) {
    if (!str) return "";
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}
