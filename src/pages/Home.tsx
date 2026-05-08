import { useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";
import TopNav from "@/components/TopNav";
import TopicChips from "@/components/TopicChips";
import KnowledgeCard from "@/components/KnowledgeCard";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { useAppStore } from "@/store/appStore";

export default function Home() {
  const navigate = useNavigate();
  const topics = useAppStore((s) => s.topics);
  const feedCardIds = useAppStore((s) => s.feedCardIds);
  const cardsById = useAppStore((s) => s.cardsById);
  const favorites = useAppStore((s) => s.favorites);
  const isLoadingMore = useAppStore((s) => s.isLoadingMore);
  const searchQuery = useAppStore((s) => s.searchQuery);

  const setSearchQuery = useAppStore((s) => s.setSearchQuery);
  const toggleTopicActive = useAppStore((s) => s.toggleTopicActive);
  const ensureFeed = useAppStore((s) => s.ensureFeed);
  const loadMore = useAppStore((s) => s.loadMore);
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);

  const activeTopicsCount = topics.filter((t) => t.isActive).length;
  const isSearching = searchQuery.trim().length > 0;

  const activeSignature = useMemo(() => {
    return topics
      .filter((t) => t.isActive)
      .map((t) => `${t.id}:${t.priority}`)
      .join("|");
  }, [topics]);

  useEffect(() => {
    if (activeTopicsCount > 0) ensureFeed();
  }, [activeSignature, activeTopicsCount, ensureFeed]);

  const filteredCardIds = useMemo(() => {
    const activeTopicIds = new Set(topics.filter((t) => t.isActive).map((t) => t.id));
    const base = feedCardIds.filter((id) => {
      const c = cardsById[id];
      if (!c) return false;
      return activeTopicIds.has(c.topicId);
    });

    const q = searchQuery.trim();
    if (!q) return base;
    const lower = q.toLowerCase();

    const scored = base
      .map((id, idx) => {
        const c = cardsById[id];
        if (!c) return null;

        const title = c.title.toLowerCase();
        const topic = c.topicName.toLowerCase();
        const tags = c.tags.map((t) => t.toLowerCase());
        const bullets = c.bullets.map((b) => b.toLowerCase());

        let score = 0;

        // 1) 标题精确匹配（最高优先）
        if (title === lower) score += 1000;
        // 2) 标题前缀匹配
        if (title.startsWith(lower)) score += 700;
        // 3) 标题包含
        if (title.includes(lower)) score += 500;
        // 4) 标签精确/包含
        if (tags.some((t) => t === lower)) score += 300;
        else if (tags.some((t) => t.includes(lower))) score += 220;
        // 5) 主题名匹配
        if (topic === lower) score += 180;
        else if (topic.includes(lower)) score += 120;
        // 6) 正文匹配（最低优先）
        if (bullets.some((b) => b.includes(lower))) score += 60;

        if (score <= 0) return null;
        return { id, score, idx };
      })
      .filter((v): v is { id: string; score: number; idx: number } => Boolean(v))
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        // 同分时保持原流顺序（越靠前优先）
        return a.idx - b.idx;
      });

    return scored.map((x) => x.id);
  }, [cardsById, feedCardIds, searchQuery, topics]);

  const sentinelRef = useInfiniteScroll({
    disabled: activeTopicsCount === 0 || isLoadingMore || isSearching,
    onLoadMore: () => loadMore(12),
  });

  return (
    <div>
      <TopNav searchValue={searchQuery} onSearchChange={setSearchQuery} />
      <div className="mx-auto max-w-6xl px-4 py-4">
        <TopicChips topics={topics} onToggle={toggleTopicActive} onQuickManage={() => navigate("/topics")} />

        {activeTopicsCount === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-zinc-300 bg-white p-8">
            <div className="flex flex-col gap-2">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-900">
                <Sparkles className="h-4 w-4 text-rose-500" />
                先选一个学习主题，我就开始随机推送切片
              </div>
              <div className="text-sm text-zinc-600">示例：机器学习、统计力学、日语、古代汉语</div>
              <button
                type="button"
                onClick={() => navigate("/topics")}
                className="mt-4 w-fit rounded-2xl bg-rose-500 px-5 py-3 text-sm font-semibold text-white hover:bg-rose-600"
              >
                去添加主题
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-6">
            <div className="columns-1 gap-3 sm:columns-2 lg:columns-3 xl:columns-4">
              {filteredCardIds.map((id) => {
                const card = cardsById[id];
                if (!card) return null;
                return (
                  <div key={id} className="mb-4">
                    <KnowledgeCard card={card} isFavorited={Boolean(favorites[id])} onToggleFavorite={() => toggleFavorite(id)} />
                  </div>
                );
              })}
            </div>

            {filteredCardIds.length === 0 && isSearching && (
              <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-6 text-sm text-zinc-600">
                没有匹配到相关知识点，请换个关键词或回到主题页添加更具体的学习主题。
              </div>
            )}

            {!isSearching && <div ref={sentinelRef} className="h-10" />}

            {isLoadingMore && !isSearching && (
              <div className="mt-4 rounded-2xl border border-zinc-200 bg-white p-4 text-sm text-zinc-600">
                正在为你随机打包下一波知识切片…
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
