import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { KnowledgeCard, Topic, UserComment, UploadedPdf } from "@/types";
import { findCatalogByTopicName, normalizeTopicName } from "@/data/topicCatalog";
import { clamp, mulberry32, pickOne, shuffleInPlace, stableHash } from "@/utils/random";

type AppState = {
  topics: Topic[];
  cardsById: Record<string, KnowledgeCard>;
  commentsByCardId: Record<string, UserComment[]>;
  feedCardIds: string[];
  favorites: Record<string, number>;
  viewedCardIds: string[];
  searchQuery: string;
  isLoadingMore: boolean;
  uploadedPdfs: Record<string, UploadedPdf>;
  ensureCardById: (cardId: string) => void;
  addTopic: (name: string) => void;
  removeTopic: (topicId: string) => void;
  toggleTopicActive: (topicId: string) => void;
  bumpTopicPriority: (topicId: string, delta: -1 | 1) => void;
  setSearchQuery: (q: string) => void;
  ensureFeed: () => void;
  loadMore: (count?: number) => void;
  toggleFavorite: (cardId: string) => void;
  recordView: (cardId: string) => void;
  addComment: (cardId: string, content: string) => void;
  addUploadedPdf: (pdf: UploadedPdf) => void;
  removeUploadedPdf: (pdfId: string) => void;
};

const now = () => Date.now();

function makeTopicId(name: string) {
  return `topic_${stableHash(name)}`;
}

function makeCommentId(seed: string) {
  return `c_${stableHash(seed + "_" + now())}`;
}

function generateSimulatedComments(card: KnowledgeCard, seed: number): UserComment[] {
  const rnd = mulberry32(seed);

  const commenters = [
    { name: "林郁明", badge: "数学系大三" },
    { name: "郑小唐", badge: "正在二轮复习" },
    { name: "苏瑾萱", badge: "统计学在读" },
  ];

  const discussions = [
    `我翻了一下盛骤那本，发现第3点其实有个前提假设没写进去，完整表述应该是 "${card.bullets[1]?.slice(0, 15) ?? "相关条件"}..."，在这里直接用会不会有风险？`,
    `例子举得很好。不过我做了几道配套题发现，把第2条和条件概率的链式分解结合起来用的时候容易出错，有没有比较稳的判断顺序？`,
    `这节和上一张"${card.tags[0] ?? "相关概念"}"其实有内在联系，建议放在一起看。这张先理解定义，下一张再去看它的应用，逻辑会更顺。`,
  ];

  const selected = shuffleInPlace([...discussions], rnd).slice(0, 3);

  return selected.map((content, idx) => ({
    id: makeCommentId(`${card.id}_${idx}`),
    cardId: card.id,
    authorName: commenters[idx]!.name,
    authorBadge: commenters[idx]!.badge,
    content,
    createdAt: now() - (idx + 1) * (30 + Math.floor(rnd() * 120)) * 60_000,
    likes: Math.floor(rnd() * 15) + 2,
  }));
}

function generateGenericConcepts(topicName: string) {
  const base = topicName.trim() || "学习";
  const tags = ["入门", "核心", "方法", "误区", "练习"];
  const ideas = [
    { title: `${base}：先搭框架，再填细节（高效入门路线）`, t: ["先确定本学科的三大问题域：对象、方法、评价。", "用一张思维导图做目录级框架，别急着背细节。", "每学完一个章节，用3句话复述：定义-例子-反例。"] },
    { title: `${base}最容易踩的坑：只刷题不复盘`, t: ["练习不是重复，而是找错误模式。", "每次做错都要写一句「错因标签」（概念/计算/读题）。", "把错题变成「触发器」，下次看到就能自动想起。"] },
    { title: `${base}的「权威感」怎么来：先盯住一套教材/课程`, t: ["选择一套经典教材或名校公开课，跟着术语体系走。", "遇到分歧时，以定义、定理和例题的可验证性为准。", "把常见结论写成「如果…那么…」的可检验句子。"] },
    { title: `${base}的速记法：把概念写成卡片`, t: ["卡片三段式：一句话定义 + 一个直觉比喻 + 一个例子。", "每张卡片只解决一个问题，别堆太多字。", "用间隔重复复习：1天、3天、7天、14天。"] },
    { title: `${base}练习建议：从"可反馈"的题开始`, t: ["优先做有标准答案/可验证的练习，建立正确感。", "把练习拆成：理解题、应用题、迁移题。", "每周做一次小项目：把知识用到一个小产出里。"] },
  ];

  return ideas.map((it, idx) => ({
    key: `generic_${idx}`,
    title: it.title,
    bullets: it.t,
    sourceHint: "建议以经典教材/公开课为主线，这里为学习路径型切片",
    tags: [pickOne(tags, mulberry32(123 + idx)), "碎片复习"],
    coverPrompt: `xhs style cover, minimal modern Chinese typography, study notes, ${base}, clean white background, red accent, soft shadow`,
  }));
}

function pickActiveTopics(topics: Topic[]) {
  const active = topics.filter((t) => t.isActive);
  const sorted = [...active].sort((a, b) => b.priority - a.priority);
  return sorted;
}

function chooseTopicWeighted(topics: Topic[], rnd: () => number) {
  const weights = topics.map((t) => clamp(1 + t.priority, 1, 20));
  const total = weights.reduce((a, b) => a + b, 0);
  let x = rnd() * total;
  for (let i = 0; i < topics.length; i += 1) {
    x -= weights[i]!;
    if (x <= 0) return topics[i]!;
  }
  return topics[topics.length - 1]!;
}

function makeCardFromConcept(topic: Topic, concept: { key: string; title: string; bullets: string[]; sourceHint: string; tags: string[]; coverPrompt: string }, seed: number): KnowledgeCard {
  const rnd = mulberry32(seed);
  const likes = 10 + Math.floor(rnd() * 900);
  const views = 100 + Math.floor(rnd() * 10_000);
  const comments = 5 + Math.floor(rnd() * 80);
  return {
    id: `card_${topic.id}_${concept.key}`,
    topicId: topic.id,
    topicName: topic.name,
    title: concept.title,
    coverPrompt: concept.coverPrompt,
    sourceHint: concept.sourceHint,
    bullets: concept.bullets,
    tags: concept.tags,
    createdAt: now() - Math.floor(rnd() * 14) * 24 * 60 * 60_000,
    stats: { likes, views, comments },
  };
}

function parseCardId(cardId: string) {
  const m = /^card_(topic_\d+?)_(.+)$/.exec(cardId);
  if (!m) return null;
  return { topicId: m[1]!, conceptKey: m[2]! };
}

function stripNumericSuffix(key: string) {
  return key.replace(/_\d+$/g, "");
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      topics: [
        { id: makeTopicId("机器学习"), name: "机器学习", isActive: true, priority: 2, createdAt: now() },
        { id: makeTopicId("日语"), name: "日语", isActive: true, priority: 1, createdAt: now() },
      ],
      cardsById: {},
      commentsByCardId: {},
      feedCardIds: [],
      favorites: {},
      viewedCardIds: [],
      searchQuery: "",
      isLoadingMore: false,
      uploadedPdfs: {},

      ensureCardById: (cardId) => {
        const state = get();
        if (state.cardsById[cardId]) return;

        const parsed = parseCardId(cardId);
        const topic = parsed ? state.topics.find((t) => t.id === parsed.topicId) : null;
        const topicName = topic?.name ?? "学习";
        const catalog = findCatalogByTopicName(topicName);
        const concepts = catalog?.concepts ?? generateGenericConcepts(topicName);
        const wantKey = parsed ? stripNumericSuffix(parsed.conceptKey) : "generic_0";
        const concept = concepts.find((c) => c.key === wantKey) ?? concepts[0]!;

        const virtualTopic: Topic = topic ?? {
          id: parsed?.topicId ?? makeTopicId(topicName),
          name: topicName,
          isActive: true,
          priority: 1,
          createdAt: now(),
        };

        const seed = stableHash(`${virtualTopic.id}:${cardId}`);
        const rnd = mulberry32(seed);
        const card: KnowledgeCard = {
          id: cardId,
          topicId: virtualTopic.id,
          topicName: virtualTopic.name,
          title: concept.title,
          coverPrompt: concept.coverPrompt,
          sourceHint: concept.sourceHint,
          bullets: concept.bullets,
          tags: concept.tags,
          createdAt: now() - Math.floor(rnd() * 14) * 24 * 60 * 60_000,
          stats: {
            likes: 10 + Math.floor(rnd() * 900),
            views: 100 + Math.floor(rnd() * 10_000),
            comments: 5 + Math.floor(rnd() * 80),
          },
        };

        set({
          cardsById: { ...state.cardsById, [cardId]: card },
          commentsByCardId: state.commentsByCardId[cardId]
            ? state.commentsByCardId
            : { ...state.commentsByCardId, [cardId]: generateSimulatedComments(card, stableHash(card.id)) },
          topics: topic ? state.topics : [virtualTopic, ...state.topics],
        });
      },

      addTopic: (name) => {
        const normalized = normalizeTopicName(name);
        if (!normalized.trim()) return;
        const id = makeTopicId(normalized);
        const existing = get().topics.find((t) => t.id === id);
        if (existing) {
          set({
            topics: get().topics.map((t) => (t.id === id ? { ...t, isActive: true } : t)),
            feedCardIds: [],
          });
          return;
        }
        const next: Topic = {
          id,
          name: normalized,
          isActive: true,
          priority: 1,
          createdAt: now(),
        };
        set({ topics: [next, ...get().topics], feedCardIds: [] });
      },

      removeTopic: (topicId) => {
        const topics = get().topics.filter((t) => t.id !== topicId);
        set({ topics, feedCardIds: [] });
      },

      toggleTopicActive: (topicId) => {
        set({
          topics: get().topics.map((t) => (t.id === topicId ? { ...t, isActive: !t.isActive } : t)),
          feedCardIds: [],
        });
      },

      bumpTopicPriority: (topicId, delta) => {
        set({
          topics: get().topics.map((t) => (t.id === topicId ? { ...t, priority: clamp(t.priority + delta, 0, 5) } : t)),
          feedCardIds: [],
        });
      },

      setSearchQuery: (q) => set({ searchQuery: q }),

      ensureFeed: () => {
        const { feedCardIds } = get();
        if (feedCardIds.length > 0) return;
        get().loadMore(12);
      },

      loadMore: (count = 12) => {
        const state = get();
        const activeTopics = pickActiveTopics(state.topics);
        if (state.isLoadingMore) return;
        if (activeTopics.length === 0) return;

        set({ isLoadingMore: true });

        const topicNames = activeTopics.map((t) => t.name);
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000);

        fetch("http://localhost:3001/api/generate-cards", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ topic: topicNames[0], count }),
          signal: controller.signal,
        })
          .then((r) => r.json())
          .then((data: { cards?: Array<{ title: string; bullets: string[]; tags: string[]; sourceHint: string; coverPrompt: string }> }) => {
            if (!data.cards?.length) throw new Error("no cards");

            const cardsById = { ...get().cardsById };
            const commentsByCardId = { ...get().commentsByCardId };
            const feedCardIds = Array.from(new Set(get().feedCardIds));
            const seen = new Set(feedCardIds);

            for (const card of data.cards) {
              const topicName = topicNames[0];
              const topicId = activeTopics.find((t) => t.name === topicName)?.id ?? activeTopics[0]!.id;
              const key = `ai_${feedCardIds.length}_${Date.now()}`;
              const cardId = `card_${topicId}_${key}`;
              const virtualCard: KnowledgeCard = {
                id: cardId,
                topicId,
                topicName,
                title: card.title,
                coverPrompt: card.coverPrompt,
                sourceHint: card.sourceHint,
                bullets: card.bullets,
                tags: card.tags,
                createdAt: Date.now(),
                stats: { likes: 10, views: 100, comments: 5 },
              };
              cardsById[cardId] = virtualCard;
              if (!commentsByCardId[cardId]) {
                commentsByCardId[cardId] = generateSimulatedComments(virtualCard, stableHash(cardId));
              }
              feedCardIds.push(cardId);
              seen.add(cardId);
            }

            set({ cardsById, commentsByCardId, feedCardIds, isLoadingMore: false });
          })
          .catch(() => {
            const rnd = mulberry32(stableHash(activeTopics.map((t) => `${t.id}:${t.priority}`).join("|")) + get().feedCardIds.length + now());
            const cardsById = { ...get().cardsById };
            const commentsByCardId = { ...get().commentsByCardId };
            const feedCardIds = Array.from(new Set(get().feedCardIds));
            const seen = new Set(feedCardIds);

            for (let i = 0; i < count; i += 1) {
              const topic = chooseTopicWeighted(activeTopics, rnd);
              const catalog = findCatalogByTopicName(topic.name);
              const concepts = catalog?.concepts ?? generateGenericConcepts(topic.name);
              const order = [...Array(concepts.length).keys()];
              shuffleInPlace(order, rnd);
              let picked = null as null | { key: string; title: string; bullets: string[]; sourceHint: string; tags: string[]; coverPrompt: string };
              for (const idx of order) {
                const c = concepts[idx]!;
                const id = `card_${topic.id}_${c.key}`;
                if (!seen.has(id)) { picked = c; break; }
              }
              if (!picked) {
                const c = pickOne(concepts, rnd);
                let nextKey = "";
                for (let attempt = 0; attempt < 8; attempt += 1) {
                  const candidate = `${c.key}_v${feedCardIds.length}_${Math.floor(rnd() * 1_000_000_000)}`;
                  const candidateId = `card_${topic.id}_${candidate}`;
                  if (!seen.has(candidateId)) { nextKey = candidate; break; }
                }
                if (!nextKey) nextKey = `${c.key}_v${feedCardIds.length}_${Date.now()}_${i}`;
                picked = { ...c, key: nextKey };
              }
              const card = makeCardFromConcept(topic, picked, stableHash(`${topic.id}:${picked.key}:${feedCardIds.length}`));
              cardsById[card.id] = card;
              if (!commentsByCardId[card.id]) {
                commentsByCardId[card.id] = generateSimulatedComments(card, stableHash(card.id));
              }
              feedCardIds.push(card.id);
              seen.add(card.id);
            }

            set({ cardsById, commentsByCardId, feedCardIds, isLoadingMore: false });
          })
          .finally(() => {
            clearTimeout(timeoutId);
          });
      },

      toggleFavorite: (cardId) => {
        const next = { ...get().favorites };
        if (next[cardId]) delete next[cardId];
        else next[cardId] = now();
        set({ favorites: next });
      },

      recordView: (cardId) => {
        const viewed = get().viewedCardIds.filter((id) => id !== cardId);
        viewed.unshift(cardId);
        set({
          viewedCardIds: viewed.slice(0, 200),
          cardsById: get().cardsById[cardId]
            ? {
                ...get().cardsById,
                [cardId]: {
                  ...get().cardsById[cardId]!,
                  stats: {
                    ...get().cardsById[cardId]!.stats,
                    views: get().cardsById[cardId]!.stats.views + 1,
                  },
                },
              }
            : get().cardsById,
        });
      },

      addComment: (cardId, content) => {
        const trimmed = content.trim();
        if (!trimmed) return;
        const existing = get().commentsByCardId[cardId] ?? [];
        const next: UserComment = {
          id: makeCommentId(`${cardId}_${existing.length}`),
          cardId,
          authorName: "你",
          authorBadge: "提问",
          content: trimmed,
          createdAt: now(),
          likes: 0,
        };
        set({
          commentsByCardId: { ...get().commentsByCardId, [cardId]: [next, ...existing] },
          cardsById: get().cardsById[cardId]
            ? {
                ...get().cardsById,
                [cardId]: {
                  ...get().cardsById[cardId]!,
                  stats: {
                    ...get().cardsById[cardId]!.stats,
                    comments: get().cardsById[cardId]!.stats.comments + 1,
                  },
                },
              }
            : get().cardsById,
        });
      },

      addUploadedPdf: (pdf) => {
        set({ uploadedPdfs: { ...get().uploadedPdfs, [pdf.id]: pdf } });
      },

      removeUploadedPdf: (pdfId) => {
        const next = { ...get().uploadedPdfs };
        delete next[pdfId];
        set({ uploadedPdfs: next });
      },
    }),
    {
      name: "learn-xhs-store",
      partialize: (s) => ({
        topics: s.topics,
        feedCardIds: s.feedCardIds,
        cardsById: s.cardsById,
        commentsByCardId: s.commentsByCardId,
        favorites: s.favorites,
        viewedCardIds: s.viewedCardIds,
        uploadedPdfs: s.uploadedPdfs,
      }),
    },
  ),
);
