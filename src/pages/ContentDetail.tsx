import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Bookmark, Eye, Heart, MessageCircle } from "lucide-react";
import TopNav from "@/components/TopNav";
import CommentThread from "@/components/CommentThread";
import { useAppStore } from "@/store/appStore";
import { makeCoverUrl } from "@/utils/image";
import { cn } from "@/lib/utils";

function safeDecode(v: string) {
  try {
    return decodeURIComponent(v);
  } catch {
    return v;
  }
}

export default function ContentDetail() {
  const params = useParams();
  const id = safeDecode(params.id ?? "");

  const ensureCardById = useAppStore((s) => s.ensureCardById);
  const recordView = useAppStore((s) => s.recordView);

  useEffect(() => {
    if (!id) return;
    ensureCardById(id);
    recordView(id);
  }, [ensureCardById, id, recordView]);

  const card = useAppStore((s) => s.cardsById[id]);
  const comments = useAppStore((s) => s.commentsByCardId[id] ?? []);
  const isFavorited = useAppStore((s) => Boolean(s.favorites[id]));
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);
  const addComment = useAppStore((s) => s.addComment);

  const coverUrl = useMemo(() => (card ? makeCoverUrl(card.coverPrompt, "portrait_16_9") : ""), [card]);

  const [explainText, setExplainText] = useState("");
  const [showExplain, setShowExplain] = useState(false);
  const [explainLoading, setExplainLoading] = useState(false);

  const [quizData, setQuizData] = useState<{
    question: string;
    options: string[];
    answerIndex: number;
    explanation: string;
  } | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showQuizResult, setShowQuizResult] = useState(false);
  const [quizLoading, setQuizLoading] = useState(false);

  async function handleExplain() {
    if (!card) return;
    setExplainLoading(true);
    setShowExplain(false);
    try {
      const res = await fetch("http://localhost:3001/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: card.topicName, concept: card.title }),
      });
      const data = await res.json() as { explanation?: string };
      setExplainText(data.explanation ?? "AI 讲解暂时不可用，请稍后再试~");
      setShowExplain(true);
    } catch {
      setExplainText("AI 讲解暂时不可用，请确保后端已启动（cd server && npm run dev）~");
      setShowExplain(true);
    } finally {
      setExplainLoading(false);
    }
  }

  async function handleQuiz() {
    if (!card) return;
    setQuizLoading(true);
    setQuizData(null);
    setSelectedAnswer(null);
    setShowQuizResult(false);
    try {
      const res = await fetch("http://localhost:3001/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: card.topicName, concept: card.title }),
      });
      const data = await res.json() as {
        question?: string;
        options?: string[];
        answerIndex?: number;
        explanation?: string;
      };
      setQuizData({
        question: data.question ?? "出题失败",
        options: data.options ?? [],
        answerIndex: data.answerIndex ?? -1,
        explanation: data.explanation ?? "",
      });
    } catch {
      setQuizData({
        question: "AI 出题暂时不可用，请确保后端已启动~",
        options: [],
        answerIndex: -1,
        explanation: "",
      });
    } finally {
      setQuizLoading(false);
    }
  }

  return (
    <div>
      <TopNav />
      <div className="mx-auto max-w-3xl px-4 py-6">
        <div className="mb-4">
          <Link to="/" className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100">
            <ArrowLeft className="h-4 w-4" />
            返回Feed
          </Link>
        </div>

        {!id ? (
          <div className="rounded-3xl border border-zinc-200 bg-white p-8 text-sm text-zinc-600">链接不完整，回到首页继续刷一会儿～</div>
        ) : !card ? (
          <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm">
            <div className="h-[240px] w-full animate-pulse bg-zinc-100" />
            <div className="space-y-3 p-5">
              <div className="h-5 w-2/3 animate-pulse rounded bg-zinc-100" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-zinc-100" />
              <div className="h-4 w-4/6 animate-pulse rounded bg-zinc-100" />
              <div className="pt-2 text-sm text-zinc-600">正在加载这张卡片内容…</div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm">
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-100">
                <img src={coverUrl} alt={card.title} className="h-full w-full object-cover" />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/50 to-transparent p-5">
                  <div className="inline-flex items-center rounded-full bg-white/90 px-2 py-1 text-[11px] font-medium text-zinc-800">{card.topicName}</div>
                  <div className="mt-2 text-xl font-bold leading-snug text-white">{card.title}</div>
                </div>
              </div>

              <div className="p-5">
                <div className="text-xs text-zinc-500">来源提示：{card.sourceHint}</div>
                <div className="mt-4 space-y-3">
                  {card.bullets.map((b, idx) => (
                    <div key={`${idx}_${b.slice(0, 10)}`} className="rounded-2xl bg-zinc-50 px-4 py-3 text-sm leading-relaxed text-zinc-800">
                      {b}
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {card.tags.map((t) => (
                    <span key={t} className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700">
                      {t}
                    </span>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-4 text-sm text-zinc-700">
                    <div className="inline-flex items-center gap-1">
                      <Heart className="h-4 w-4" />
                      {card.stats.likes}
                    </div>
                    <div className="inline-flex items-center gap-1">
                      <MessageCircle className="h-4 w-4" />
                      {card.stats.comments}
                    </div>
                    <div className="inline-flex items-center gap-1">
                      <Eye className="h-4 w-4" />
                      {card.stats.views}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleFavorite(card.id)}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold",
                      isFavorited ? "bg-rose-50 text-rose-700 hover:bg-rose-100" : "bg-zinc-900 text-white hover:bg-zinc-800",
                    )}
                  >
                    <Bookmark className={cn("h-4 w-4", isFavorited && "fill-rose-600 text-rose-600")} />
                    {isFavorited ? "取消收藏" : "收藏这张卡"}
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleExplain}
                    disabled={explainLoading}
                    className="inline-flex items-center gap-2 rounded-2xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50"
                  >
                    {explainLoading ? "🤖 讲解生成中…" : "🤖 不懂？让AI讲讲"}
                  </button>

                  <button
                    type="button"
                    onClick={handleQuiz}
                    disabled={quizLoading}
                    className="inline-flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50"
                  >
                    {quizLoading ? "📝 出题中…" : "📝 来一道小题"}
                  </button>
                </div>
              </div>
            </div>

            {showExplain && explainText && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                <div className="mb-1 font-semibold text-amber-800">🤖 AI 费曼讲解</div>
                <div className="text-sm leading-relaxed text-amber-900">{explainText}</div>
              </div>
            )}

            {quizData && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                <div className="mb-2 font-semibold text-emerald-800">{quizData.question}</div>
                <div className="space-y-2">
                  {quizData.options.map((opt, idx) => {
                    const isSelected = selectedAnswer === idx;
                    const isCorrect = idx === quizData.answerIndex;
                    let bgClass = "bg-white hover:bg-emerald-50";
                    if (showQuizResult) {
                      if (isCorrect) bgClass = "bg-emerald-200 font-semibold";
                      else if (isSelected) bgClass = "bg-rose-200";
                    } else if (isSelected) {
                      bgClass = "bg-emerald-100";
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          if (showQuizResult) return;
                          setSelectedAnswer(idx);
                          setShowQuizResult(true);
                        }}
                        disabled={showQuizResult}
                        className={`w-full cursor-pointer text-left rounded-xl px-4 py-3 text-sm transition-colors ${bgClass} disabled:cursor-default`}
                      >
                        {String.fromCharCode(65 + idx)}. {opt}
                      </button>
                    );
                  })}
                </div>
                {showQuizResult && quizData.explanation && (
                  <div className="mt-3 rounded-xl bg-emerald-100 px-4 py-3 text-sm text-emerald-700">
                    {quizData.explanation}
                  </div>
                )}
              </div>
            )}

            <CommentThread comments={comments} onAddComment={(content) => addComment(card.id, content)} />
          </div>
        )}
      </div>
    </div>
  );
}
