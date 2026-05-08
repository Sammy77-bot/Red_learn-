import { useMemo, useState } from "react";
import { Heart, SendHorizontal } from "lucide-react";
import type { UserComment } from "@/types";
import { cn } from "@/lib/utils";

type Props = {
  comments: UserComment[];
  onAddComment: (content: string) => void;
};

function timeAgo(ts: number) {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60_000);
  if (m < 1) return "刚刚";
  if (m < 60) return `${m}分钟前`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}小时前`;
  const d = Math.floor(h / 24);
  return `${d}天前`;
}

export default function CommentThread({ comments, onAddComment }: Props) {
  const [value, setValue] = useState("");

  const top = useMemo(() => comments.slice(0, 50), [comments]);

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white">
      <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3">
        <div className="text-sm font-semibold">评论区</div>
        <div className="text-xs text-zinc-500">模拟讨论 + 你也可以提问</div>
      </div>

      <div className="max-h-[420px] space-y-4 overflow-auto px-4 py-4">
        {top.map((c) => (
          <div key={c.id} className="flex gap-3">
            <div className="h-9 w-9 flex-none rounded-full bg-gradient-to-br from-rose-200 to-amber-100" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <div className="truncate text-sm font-semibold text-zinc-900">{c.authorName}</div>
                {c.authorBadge && (
                  <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-700">{c.authorBadge}</span>
                )}
                <div className="ml-auto text-[11px] text-zinc-500">{timeAgo(c.createdAt)}</div>
              </div>
              <div className="mt-1 text-sm leading-relaxed text-zinc-700">{c.content}</div>
              <button type="button" className="mt-2 inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-800">
                <Heart className={cn("h-4 w-4", c.likes > 20 && "text-rose-500")} />
                {c.likes}
              </button>
            </div>
          </div>
        ))}

        {top.length === 0 && <div className="text-sm text-zinc-500">还没有评论，来当第一个提问的人吧</div>}
      </div>

      <div className="border-t border-zinc-100 p-4">
        <div className="flex items-center gap-2 rounded-2xl border border-zinc-200 bg-white px-3 py-2 shadow-sm">
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="写下你的问题/补充（会在本地模拟显示）"
            className="w-full bg-transparent text-sm outline-none placeholder:text-zinc-400"
          />
          <button
            type="button"
            onClick={() => {
              onAddComment(value);
              setValue("");
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800"
          >
            <SendHorizontal className="h-4 w-4" />
            发送
          </button>
        </div>
      </div>
    </div>
  );
}
