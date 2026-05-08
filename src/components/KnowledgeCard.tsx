import { Bookmark, Heart, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { makeCoverUrl } from "@/utils/image";
import type { KnowledgeCard as Card } from "@/types";

type Props = {
  card: Card;
  isFavorited: boolean;
  onToggleFavorite: () => void;
};

export default function KnowledgeCard({ card, isFavorited, onToggleFavorite }: Props) {
  const coverUrl = makeCoverUrl(card.coverPrompt, "portrait_4_3");

  return (
    <div className="break-inside-avoid">
      <div className="group overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
        <Link to={`/content/${encodeURIComponent(card.id)}`} className="block">
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-100">
            <img
              src={coverUrl}
              alt={card.title}
              loading="lazy"
              className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/45 to-transparent p-3">
              <div className="inline-flex items-center rounded-full bg-white/90 px-2 py-1 text-[11px] font-medium text-zinc-800">
                {card.topicName}
              </div>
            </div>
          </div>
          <div className="p-4">
            <div className="line-clamp-2 text-[15px] font-semibold leading-snug text-zinc-900">{card.title}</div>
            <div className="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-600">{card.bullets[0]}</div>
            <div className="mt-3 flex flex-wrap gap-2">
              {card.tags.slice(0, 3).map((t) => (
                <span key={t} className="rounded-full bg-zinc-100 px-2 py-1 text-[11px] font-medium text-zinc-700">
                  {t}
                </span>
              ))}
            </div>
          </div>
        </Link>

        <div className="flex items-center justify-between gap-2 border-t border-zinc-100 px-4 py-3">
          <div className="flex items-center gap-4 text-xs text-zinc-600">
            <div className="inline-flex items-center gap-1">
              <Heart className="h-4 w-4" />
              {card.stats.likes}
            </div>
            <div className="inline-flex items-center gap-1">
              <MessageCircle className="h-4 w-4" />
              {card.stats.comments}
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onToggleFavorite();
            }}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition",
              isFavorited ? "bg-rose-50 text-rose-700 hover:bg-rose-100" : "bg-zinc-100 text-zinc-800 hover:bg-zinc-200",
            )}
          >
            <Bookmark className={cn("h-4 w-4", isFavorited && "fill-rose-600 text-rose-600")} />
            {isFavorited ? "已收藏" : "收藏"}
          </button>
        </div>
      </div>
    </div>
  );
}

