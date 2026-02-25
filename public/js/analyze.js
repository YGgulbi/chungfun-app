// ─── 상태 ───────────────────────────────────────────────────────────────────
let currentStep = 1;
let selectedTag = "몰입했던 순간";
let experiences = [];

const questions = [
    { id: "q1", question: "지금까지 살면서 가장 몰입했던 경험은 무엇인가요? 그 순간 어떤 감정이었나요?", placeholder: "예) 프로젝트 발표 준비할 때, 밤새 작업해도 전혀 피곤하지 않았어요…" },
    { id: "q2", question: "주변 사람들이 나에게 자주 묻거나, '너는 이런 걸 잘한다'고 말한 것이 있나요?", placeholder: "예) 친구들이 항상 나한테 PPT 만들어달라고 부탁해요…" },
    { id: "q3", question: "반대로, 아무리 해도 잘 되지 않거나 흥미가 생기지 않는 것은 무엇인가요?", placeholder: "예) 꼼꼼한 데이터 정리나 반복적인 작업은 너무 힘들어요…" },
    { id: "q4", question: "돈을 받지 않아도 기꺼이 하고 싶은 일이 있다면 무엇인가요?", placeholder: "예) 새로운 장소 탐방하고 후기 쓰는 것, 사람들에게 맛집 추천해주는 것…" },
    { id: "q5", question: "졸업 후 5년 뒤, 어떤 모습이어야 '잘 살고 있다'고 느낄 것 같나요?", placeholder: "예) 내가 만든 무언가가 세상에 존재하고, 사람들이 쓰고 있는 모습…" },
];

// ─── 초기화 ──────────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
    renderQA();
    setupTagButtons();
    setupFreeTextCounter();

    document.getElementById("exp-content").addEventListener("keydown", (e) => {
        if (e.key === "Enter") addExperience();
    });
    document.getElementById("exp-period").addEventListener("keydown", (e) => {
        if (e.key === "Enter") document.getElementById("exp-content").focus();
    });
});

// ─── Q&A 렌더 ─────────────────────────────────────────────────────────────────
function renderQA() {
    const list = document.getElementById("qa-list");
    list.innerHTML = questions
        .map(
            (q, i) => `
      <div class="qa-item">
        <div class="qa-question">
          <div class="qa-num">${i + 1}</div>
          <div class="qa-q-text">${q.question}</div>
        </div>
        <textarea
          class="qa-textarea"
          id="${q.id}"
          rows="3"
          placeholder="${q.placeholder}"
          oninput="autoResize(this)"
        ></textarea>
      </div>`
        )
        .join("");
}

function autoResize(el) {
    el.style.height = "auto";
    el.style.height = el.scrollHeight + "px";
}

// ─── 태그 선택 ──────────────────────────────────────────────────────────────
function setupTagButtons() {
    document.querySelectorAll(".tag-opt").forEach((btn) => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".tag-opt").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            selectedTag = btn.dataset.tag;
        });
    });
}

// ─── 경험 추가 ──────────────────────────────────────────────────────────────
function addExperience() {
    const content = document.getElementById("exp-content").value.trim();
    const period = document.getElementById("exp-period").value.trim();

    if (!content) {
        document.getElementById("exp-content").focus();
        shakeElement(document.getElementById("exp-content"));
        return;
    }

    const exp = { tag: selectedTag, period, content, id: Date.now() };
    experiences.push(exp);
    renderExperienceList();
    document.getElementById("exp-content").value = "";
    updateNextBtn();
}

function deleteExperience(id) {
    experiences = experiences.filter((e) => e.id !== id);
    renderExperienceList();
    updateNextBtn();
}

function renderExperienceList() {
    const list = document.getElementById("experience-list");

    if (experiences.length === 0) {
        list.innerHTML = `
      <div class="exp-empty-hint">
        <span>📝</span>
        <span>경험을 추가하면 여기에 표시됩니다. 최소 2개 이상 입력해 주세요.</span>
      </div>`;
        return;
    }

    const tagClass = {
        "몰입했던 순간": "exp-tag-flow",
        "칭찬받은 일": "exp-tag-praise",
        "시간 가는 줄 몰랐던 것": "exp-tag-timeless",
        "후회되는 경험": "exp-tag-regret",
    };

    list.innerHTML = experiences
        .map(
            (exp) => `
      <div class="exp-item" id="exp-${exp.id}">
        <span class="exp-tag ${tagClass[exp.tag] || "exp-tag-flow"}">${exp.tag}</span>
        ${exp.period ? `<span class="exp-period">${exp.period}</span>` : ""}
        <span class="exp-content">${escapeHtml(exp.content)}</span>
        <button class="exp-delete" onclick="deleteExperience(${exp.id})" title="삭제">×</button>
      </div>`
        )
        .join("");
}

function updateNextBtn() {
    const btn = document.getElementById("step1-next");
    const hint = btn.querySelector(".step-hint");
    if (experiences.length >= 2) {
        btn.disabled = false;
        if (hint) hint.textContent = `(${experiences.length}개 입력됨)`;
    } else {
        btn.disabled = true;
        if (hint) hint.textContent = `(최소 2개 필요, 현재 ${experiences.length}개)`;
    }
}

// ─── 자유 입력 글자 수 ────────────────────────────────────────────────────────
function setupFreeTextCounter() {
    const ta = document.getElementById("free-text");
    const counter = document.getElementById("char-count");
    ta.addEventListener("input", () => {
        const len = ta.value.length;
        counter.textContent = len;
        if (len > 500) ta.value = ta.value.slice(0, 500);
    });
}

// ─── 스텝 이동 ──────────────────────────────────────────────────────────────
function goToStep(step) {
    // 현재 패널 숨기기
    document.querySelectorAll(".step-panel").forEach((p) => p.classList.remove("active"));
    document.getElementById(`step-${step}`).classList.add("active");
    currentStep = step;
    updateProgress(step);
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function updateProgress(step) {
    document.querySelectorAll(".step-dot").forEach((dot, i) => {
        const dotStep = i + 1;
        dot.classList.remove("active", "done");
        if (dotStep < step) dot.classList.add("done");
        else if (dotStep === step) dot.classList.add("active");
    });

    document.querySelectorAll(".step-line").forEach((line, i) => {
        line.classList.toggle("done", i + 1 < step);
    });
}

// ─── AI 분석 시작 ─────────────────────────────────────────────────────────────
async function startAnalysis() {
    // 데이터 수집
    const answers = questions.map((q) => ({
        question: q.question,
        answer: document.getElementById(q.id)?.value?.trim() || "",
    }));

    const freeText = document.getElementById("free-text").value.trim();

    // 로딩 화면으로 전환
    document.querySelectorAll(".step-panel").forEach((p) => p.classList.remove("active"));
    document.getElementById("step-loading").classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });

    // 로딩 스텝 애니메이션
    animateLoadingSteps();

    try {
        const res = await fetch("/api/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ timeline: experiences, answers, freeText }),
        });

        const json = await res.json();

        if (!res.ok || !json.success) throw new Error(json.error || "분석 실패");

        // 결과를 sessionStorage에 저장 후 결과 페이지로 이동
        sessionStorage.setItem("analysisResult", JSON.stringify(json.data));
        sessionStorage.setItem("inputSummary", JSON.stringify({ expCount: experiences.length, answerCount: answers.filter(a => a.answer).length }));

        window.location.href = "/result";
    } catch (err) {
        console.error(err);
        alert("❌ 분석 중 오류가 발생했습니다.\n\n" + err.message + "\n\nAPI 키가 올바르게 설정되었는지 확인해 주세요.");
        goToStep(3);
    }
}

// ─── 로딩 스텝 애니메이션 ─────────────────────────────────────────────────────
function animateLoadingSteps() {
    const steps = ["ls-1", "ls-2", "ls-3", "ls-4"];
    let idx = 0;

    const advance = () => {
        if (idx > 0) {
            const prev = document.getElementById(steps[idx - 1]);
            if (prev) { prev.classList.remove("active"); prev.classList.add("done"); prev.textContent = "✓ " + prev.textContent.replace(/^[🔍📅💡🚀]\s/, ""); }
        }
        if (idx < steps.length) {
            const cur = document.getElementById(steps[idx]);
            if (cur) cur.classList.add("active");
            idx++;
            setTimeout(advance, 1800);
        }
    };

    advance();
}

// ─── 유틸 ────────────────────────────────────────────────────────────────────
function escapeHtml(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function shakeElement(el) {
    el.style.animation = "none";
    el.style.border = "1px solid #ff5f6d";
    setTimeout(() => { el.style.border = ""; }, 1200);
}
