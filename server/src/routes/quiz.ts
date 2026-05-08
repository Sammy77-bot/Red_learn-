import { Router } from 'express';
import { QUIZ_PROMPT } from '../prompts.js';
import { generateStructuredJSON } from '../llm.js';

const router = Router();

router.post('/quiz', async (req, res) => {
  try {
    const { topic, concept } = req.body as { topic?: string; concept?: string };

    if (!topic || !concept) {
      res.status(400).json({ error: 'topic and concept are required' });
      return;
    }

    const prompt = QUIZ_PROMPT
      .replace(/\{topic\}/g, topic)
      .replace(/\{concept\}/g, concept);

    const quiz = await generateStructuredJSON<{
      question: string;
      options: string[];
      answerIndex: number;
      explanation: string;
    }>(
      '你是一位出题专家。严格按JSON格式输出，不要输出任何其他内容。',
      prompt,
      0.7,
    );

    res.json(quiz);
  } catch (err) {
    console.error('[/api/quiz]', err);
    res.status(500).json({ error: 'Quiz generation failed', details: String(err) });
  }
});

export default router;
