import { Hash, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Topic } from "@/types";

type Props = {
  topics: Topic[];
  onToggle: (topicId: string) => void;
  onQuickManage?: () => void;
};

export default function TopicChips({ topics, onToggle, onQuickManage }: Props) {
  const active = topics.filter((t) => t.isActive);
  const sorted = [...topics].sort((a, b) => b.priority - a.priority);

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1">
      <button
        type="button"
        onClick={onQuickManage}
        className="inline-flex items-center gap-2 rounded-2xl border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-800 shadow-sm hover:bg-zinc-50"
      >
        <SlidersHorizontal className="h-4 w-4" />
        主题管理
      </button>

      <div className="h-6 w-px bg-zinc-200" />

      {sorted.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => onToggle(t.id)}
          className={cn(
            "inline-flex items-center gap-2 rounded-2xl px-3 py-2 text-sm font-medium transition",
            t.isActive ? "bg-rose-500 text-white hover:bg-rose-600" : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200",
          )}
        >
          <Hash className="h-4 w-4" />
          {t.name}
        </button>
      ))}

      {active.length === 0 && (
        <div className="text-sm text-zinc-500">先开启一个主题，Feed 才会开始推送</div>
      )}
    </div>
  );
}

