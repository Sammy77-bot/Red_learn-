import { Router } from 'express';
import { generateStructuredJSON, chatCompletion } from '../llm.js';

const router = Router();

interface PdfQuizBody {
  topic: string;
  pdfText: string;
  concept?: string;
  questionCount?: number;
}

const PDF_QUIZ_SYSTEM = `你是一位出题专家，严谨、精确，所出题目必须有唯一正确答案，必须严格基于所给教材文本，不得有任何超出文本范围的推断。`;

function buildPdfQuizPrompt(topic: string, pdfChunk: string, concept?: string): string {
  const base = concept
    ? `教材文本：\n${pdfChunk}\n\n请基于上述文本，针对「${concept}」这个核心概念，出1道高质量选择题。`
    : `教材文本：\n${pdfChunk}\n\n请基于上述文本，出1道高质量选择题，考察对核心概念的理解。`;

  return `${base}

要求：
- 题目必须直接来自或严格基于文本内容，不得添加文本未涉及的信息
- 4个选项中只有1个正确，其他3个是"看起来合理但实际错误"的混淆项
- 混淆项要能体现对概念的真实误解，而不是明显错误
- 答案要明确（answerIndex: 0-3）
- 给出1句话解析，说明正确答案为什么对，错在哪里

严格按以下JSON格式输出（不要输出任何其他内容）：
{
  "question": "题目内容",
  "options": ["选项A", "选项B", "选项C", "选项D"],
  "answerIndex": 0,
  "explanation": "解析说明"
}`;
}

router.post('/quiz-from-pdf', async (req, res) => {
  try {
    const { topic, pdfText, concept, questionCount = 1 } = req.body as PdfQuizBody;

    if (!pdfText || typeof pdfText !== 'string') {
      res.status(400).json({ error: 'pdfText is required' });
      return;
    }

    const safeCount = Math.min(Math.max(1, questionCount), 10);
    const chunkSize = 1500;
    const chunks: string[] = [];
    let start = 0;
    while (start < pdfText.length) {
      const end = Math.min(start + chunkSize, pdfText.length);
      const boundary = pdfText.lastIndexOf('。', end);
      const sliceEnd = boundary > start + chunkSize * 0.5 ? boundary + 1 : end;
      chunks.push(pdfText.slice(start, sliceEnd));
      start = sliceEnd;
    }

    const results: Array<{
      question: string;
      options: string[];
      answerIndex: number;
      explanation: string;
    }> = [];

    for (let i = 0; i < safeCount; i++) {
      const chunk = chunks[i % chunks.length] ?? chunks[0]!;
      const prompt = buildPdfQuizPrompt(topic, chunk, concept);

      try {
        const quiz = await generateStructuredJSON<{
          question: string;
          options: string[];
          answerIndex: number;
          explanation: string;
        }>(PDF_QUIZ_SYSTEM, prompt, 0.3);

        if (quiz.question && quiz.options?.length === 4) {
          results.push(quiz);
        }
      } catch (err) {
        console.error(`[/api/quiz-from-pdf] attempt ${i} failed:`, err);
      }
    }

    if (results.length === 0) {
      res.status(500).json({ error: 'Quiz generation failed, please try again' });
      return;
    }

    res.json({ quizzes: results });
  } catch (err) {
    console.error('[/api/quiz-from-pdf]', err);
    res.status(500).json({ error: 'Quiz generation failed', details: String(err) });
  }
});

export default router;
