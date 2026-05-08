import { Link } from "react-router-dom";
import { Bookmark, Clock, Sparkles } from "lucide-react";
import TopNav from "@/components/TopNav";
import { useAppStore } from "@/store/appStore";
import KnowledgeCard from "@/components/KnowledgeCard";

export default function Profile() {
  const cardsById = useAppStore((s) => s.cardsById);
  const favorites = useAppStore((s) => s.favorites);
  const viewed = useAppStore((s) => s.viewedCardIds);
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);

  const favoriteIds = Object.keys(favorites).sort((a, b) => (favorites[b] ?? 0) - (favorites[a] ?? 0));
  const favoriteCards = favoriteIds.map((id) => cardsById[id]).filter(Boolean);
  const viewedCards = viewed.map((id) => cardsById[id]).filter(Boolean);

  return (
    <div>
      <TopNav />
      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-lg font-semibold">我的学习</div>
              <div className="mt-1 text-sm text-zinc-600">收藏你觉得有用的卡片，回头就能快速复习</div>
            </div>
            <Link to="/" className="inline-flex items-center gap-2 rounded-2xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white hover:bg-zinc-800">
              <Sparkles className="h-4 w-4" />
              继续刷
            </Link>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 text-sm font-semibold">
              <Bookmark className="h-4 w-4 text-rose-500" />
              我的收藏
            </div>
            {favoriteCards.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-6 text-sm text-zinc-600">还没有收藏，去首页点几张“收藏”吧</div>
            ) : (
              <div className="space-y-4">
                {favoriteCards.slice(0, 6).map((c) => (
                  <KnowledgeCard key={c!.id} card={c!} isFavorited={true} onToggleFavorite={() => toggleFavorite(c!.id)} />
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="mb-3 inline-flex items-center gap-2 text-sm font-semibold">
              <Clock className="h-4 w-4 text-zinc-600" />
              最近看过
            </div>
            {viewedCards.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-6 text-sm text-zinc-600">还没有浏览记录，从首页点开一张卡就会出现</div>
            ) : (
              <div className="space-y-4">
                {viewedCards.slice(0, 6).map((c) => (
                  <KnowledgeCard key={c!.id} card={c!} isFavorited={Boolean(favorites[c!.id])} onToggleFavorite={() => toggleFavorite(c!.id)} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

