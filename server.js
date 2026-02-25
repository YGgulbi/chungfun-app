require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ─── 분석 엔드포인트 ──────────────────────────────────────────────────────────
app.post("/api/analyze", async (req, res) => {
  const { timeline, answers, freeText } = req.body;

  if (!timeline && !answers && !freeText) {
    return res.status(400).json({ error: "분석할 데이터가 없습니다." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "여기에_API_키_입력") {
    return res.status(500).json({ error: ".env 파일에 GEMINI_API_KEY를 입력해 주세요." });
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // 타임라인 포맷
    const timelineText = (timeline || [])
      .map((item) => "[" + item.tag + "] " + (item.period ? item.period + " : " : "") + item.content)
      .join("\n");

    // Q&A 포맷
    const qaText = (answers || [])
      .map((a) => "Q: " + a.question + "\nA: " + a.answer)
      .join("\n\n");

    // JSON 스키마 예시 (백틱 없이 일반 문자열로 구성)
    const jsonSchema = JSON.stringify({
      summary: "사용자를 한 줄로 표현하는 문장 (50자 이내, 따뜻하고 통찰 있게)",
      loves: [
        {
          title: "좋아하는 일 키워드 (10자 이내)",
          description: "왜 이것을 좋아하는지 경험 기반 근거 포함 (60자 이내)",
          evidence: "실제 경험에서 가져온 근거 한 줄"
        }
      ],
      strengths: [
        {
          title: "잘하는 일 키워드 (10자 이내)",
          description: "왜 이것을 잘하는지 경험 기반 근거 포함 (60자 이내)",
          evidence: "실제 경험에서 가져온 근거 한 줄"
        }
      ],
      projects: [
        {
          title: "프로젝트/행동 제안 제목",
          description: "구체적으로 어떻게 시작하면 좋은지 (80자 이내)",
          difficulty: "쉬움 | 보통 | 도전",
          timeline: "예상 소요 기간 (예: 1주일, 1개월)",
          tags: ["관련 키워드1", "키워드2"]
        }
      ],
      insight: "기존 심리검사(MBTI 등)가 알려주지 않는, 이 사람만의 특별한 인사이트 (100자 이내)"
    }, null, 2);

    const prompt = [
      "당신은 사람의 경험과 패턴을 분석해 '좋아하는 일'과 '잘하는 일'을 도출하는 전문 분석가입니다.",
      "MBTI나 사주처럼 유형을 나누는 것이 아니라, 실제 경험 데이터에서 구체적이고 행동 가능한 인사이트를 제공합니다.",
      "",
      "아래는 사용자가 직접 기입한 경험과 데이터입니다:",
      "",
      "=== 경험 타임라인 ===",
      timelineText || "(없음)",
      "",
      "=== 심층 질문 답변 ===",
      qaText || "(없음)",
      "",
      "=== 추가로 하고 싶은 말 ===",
      freeText || "(없음)",
      "",
      "위 데이터를 바탕으로 다음 JSON 형식으로만 반환하세요. 마크다운 없이 순수 JSON만 반환하세요.",
      "",
      jsonSchema,
      "",
      "중요 규칙:",
      "- loves는 3개, strengths는 3개, projects는 3개 도출",
      "- 경험 데이터에 없는 내용을 창작하지 말 것",
      "- 추상적 표현보다 구체적이고 행동 가능한 언어 사용",
      "- 반드시 한국어로만 답변"
    ].join("\n");

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    // JSON 파싱 (혹시 마크다운 감싸진 경우 제거)
    let analysisData;
    try {
      analysisData = JSON.parse(text);
    } catch (_) {
      const cleaned = text
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();
      analysisData = JSON.parse(cleaned);
    }

    res.json({ success: true, data: analysisData });
  } catch (err) {
    console.error("분석 오류:", err.message);
    res.status(500).json({ error: "분석 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요." });
  }
});

// ─── 페이지 라우팅 ─────────────────────────────────────────────────────────────
app.get("/", (req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));
app.get("/analyze", (req, res) => res.sendFile(path.join(__dirname, "public", "analyze.html")));
app.get("/result", (req, res) => res.sendFile(path.join(__dirname, "public", "result.html")));

app.listen(PORT, () => {
  console.log("✅ 서버 실행 중: http://localhost:" + PORT);
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "여기에_API_키_입력") {
    console.warn("⚠️  .env 파일에 GEMINI_API_KEY를 설정해야 AI 분석 기능이 작동합니다.");
  }
});
