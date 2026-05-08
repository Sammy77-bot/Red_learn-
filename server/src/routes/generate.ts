import { Router } from 'express';
import { CARD_SYSTEM_PROMPT, OUTLINE_SYSTEM_PROMPT, buildCardPrompt, buildOutlinePrompt } from '../prompts.js';
import { generateStructuredJSON } from '../llm.js';

const router = Router();

interface CardResult {
  title: string;
  bullets: string[];
  tags: string[];
  sourceHint: string;
  coverPrompt: string;
}

router.post('/generate-cards', async (req, res) => {
  try {
    const { topic, count = 1 } = req.body as { topic?: string; count?: number };

    if (!topic || typeof topic !== 'string') {
      res.status(400).json({ error: 'topic is required' });
      return;
    }

    const safeCount = Math.min(Math.max(1, count), 10);
    const cards: CardResult[] = [];

    const outlineResp = await generateStructuredJSON<{ outline: string[] }>(
      OUTLINE_SYSTEM_PROMPT,
      buildOutlinePrompt(topic, safeCount),
      0.2,
    );

    const outline = (outlineResp.outline ?? []).filter((s) => typeof s === 'string' && s.trim().length > 0).slice(0, safeCount);
    const fallback = Array.from({ length: safeCount }, (_v, i) => `${topic}（知识点 ${i + 1}）`);
    const concepts = outline.length > 0 ? outline : fallback;

    const previousTitles: string[] = [];
    for (let i = 0; i < concepts.length; i++) {
      const concept = concepts[i]!;
      const userPrompt = buildCardPrompt(topic, concept, i + 1, concepts.length, previousTitles);
      const card = await generateStructuredJSON<CardResult>(CARD_SYSTEM_PROMPT, userPrompt, 0.35);
      cards.push(card);
      if (card.title) previousTitles.push(card.title);
    }

    res.json({ cards });
  } catch (err) {
    console.error('[/api/generate-cards]', err);
    res.status(500).json({ error: 'Generation failed', details: String(err) });
  }
});

export default router;
