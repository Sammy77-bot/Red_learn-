import { Router } from 'express';
import { EXPLAIN_PROMPT } from '../prompts.js';
import { chatCompletion } from '../llm.js';

const router = Router();

router.post('/explain', async (req, res) => {
  try {
    const { topic, concept, question } = req.body as { topic?: string; concept?: string; question?: string };

    if (!topic || !concept) {
      res.status(400).json({ error: 'topic and concept are required' });
      return;
    }

    const prompt = EXPLAIN_PROMPT
      .replace(/\{topic\}/g, topic)
      .replace(/\{concept\}/g, concept)
      .replace(/\{question_section\}/g, question ? `user想问: ${question}` : "");

    const explanation = await chatCompletion([{ role: 'user', content: prompt }], 0.7);
    res.json({ explanation });
  } catch (err) {
    console.error('[/api/explain]', err);
    res.status(500).json({ error: 'Explanation failed', details: String(err) });
  }
});

export default router;
