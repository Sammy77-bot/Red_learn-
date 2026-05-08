import { useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2, Upload, FileText, X } from "lucide-react";
import TopNav from "@/components/TopNav";
import { useAppStore } from "@/store/appStore";
import { extractPdfChunks } from "@/utils/pdf";
import { cn } from "@/lib/utils";

const EXAMPLES = ["机器学习", "统计力学", "日语", "古代汉语", "高等数学", "线性代数", "概率论", "计算机网络"];

export default function Topics() {
  const [value, setValue] = useState("");
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const topics = useAppStore((s) => s.topics);
  const uploadedPdfs = useAppStore((s) => s.uploadedPdfs);
  const addTopic = useAppStore((s) => s.addTopic);
  const removeTopic = useAppStore((s) => s.removeTopic);
  const toggleTopicActive = useAppStore((s) => s.toggleTopicActive);
  const bumpTopicPriority = useAppStore((s) => s.bumpTopicPriority);
  const addUploadedPdf = useAppStore((s) => s.addUploadedPdf);
  const removeUploadedPdf = useAppStore((s) => s.removeUploadedPdf);

  const sorted = useMemo(() => [...topics].sort((a, b) => b.priority - a.priority || b.createdAt - a.createdAt), [topics]);
  const pdfList = useMemo(() => Object.values(uploadedPdfs).sort((a, b) => b.createdAt - a.createdAt), [uploadedPdfs]);

  async function handlePdfFile(file: File) {
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setUploadError("请上传 PDF 文件（.pdf）");
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setUploadError("文件过大，请上传小于 20MB 的 PDF");
      return;
    }
    setUploadLoading(true);
    setUploadError("");
    try {
      const chunks = await extractPdfChunks(file, 1200);
      const topicName = file.name.replace(/\.pdf$/i, "").replace(/[_-]/g, " ").trim();
      const pdfId = `pdf_${Date.now()}_${Math.random().toString(36).slice(2)}`;
      addUploadedPdf({
        id: pdfId,
        name: file.name,
        text: chunks.join("\n\n"),
        createdAt: Date.now(),
      });
      addTopic(topicName);
    } catch {
      setUploadError("PDF 解析失败，请确认文件未加密或损坏");
    } finally {
      setUploadLoading(false);
    }
  }

  function handleFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handlePdfFile(file);
    e.target.value = "";
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handlePdfFile(file);
  }

  return (
    <div>
      <TopNav />
      <div className="mx-auto max-w-3xl px-4 py-6 space-y-5">

        {/* PDF 上传区 */}
        <div className="rounded-3xl border-2 border-dashed border-zinc-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-rose-50">
              <FileText className="h-4 w-4 text-rose-600" />
            </div>
            <div>
              <div className="text-base font-semibold">上传教材 PDF</div>
              <div className="text-xs text-zinc-500">上传后系统会解析教材内容，生成专属知识卡片（PDF 在本地处理，不上传服务器）</div>
            </div>
          </div>

          <div
            role="button"
            tabIndex={0}
            onClick={() => !uploadLoading && fileInputRef.current?.click()}
            onKeyDown={(e) => e.key === "Enter" && !uploadLoading && fileInputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            className={cn(
              "mt-4 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 cursor-pointer transition-colors",
              dragOver ? "border-rose-400 bg-rose-50" : "border-zinc-200 bg-zinc-50 hover:border-zinc-300 hover:bg-zinc-100",
              uploadLoading && "opacity-50 cursor-not-allowed",
            )}
          >
            <Upload className={cn("h-8 w-8 mb-2", dragOver ? "text-rose-500" : "text-zinc-400")} />
            <div className="text-sm font-medium text-zinc-700">
              {uploadLoading ? "正在解析 PDF…" : "点击上传或拖拽 PDF 文件到这里"}
            </div>
            <div className="mt-1 text-xs text-zinc-400">支持《高等数学》《古代汉语》等教材 PDF，建议小于 20MB</div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={handleFileInput}
            />
          </div>

          {uploadError && (
            <div className="mt-3 rounded-xl bg-rose-50 px-4 py-2 text-sm text-rose-700">{uploadError}</div>
          )}

          {pdfList.length > 0 && (
            <div className="mt-4 space-y-2">
              <div className="text-xs font-medium text-zinc-500">已上传的教材</div>
              {pdfList.map((pdf) => (
                <div key={pdf.id} className="flex items-center justify-between rounded-xl bg-zinc-50 px-4 py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="h-4 w-4 shrink-0 text-zinc-400" />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-zinc-800">{pdf.name}</div>
                      <div className="text-xs text-zinc-400">
                        {(pdf.text.length / 1000).toFixed(0)} 千字 · {new Date(pdf.createdAt).toLocaleDateString("zh-CN")}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeUploadedPdf(pdf.id)}
                    className="shrink-0 rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-200 hover:text-rose-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 主题管理区 */}
        <div className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="text-lg font-semibold">管理学习主题</div>
          <div className="mt-1 text-sm text-zinc-600">添加主题后，首页会随机推送相关的权威知识点切片</div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <div className="flex flex-1 items-center gap-2 rounded-2xl border border-zinc-200 bg-white px-3 py-2 shadow-sm">
              <input
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (addTopic(value), setValue(""))}
                placeholder="输入你想学的主题（例如：统计力学、古代汉语、高等数学…）"
                className="w-full bg-transparent text-sm outline-none placeholder:text-zinc-400"
              />
            </div>
            <button
              type="button"
              onClick={() => { addTopic(value); setValue(""); }}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-rose-500 px-4 py-3 text-sm font-semibold text-white hover:bg-rose-600"
            >
              <Plus className="h-4 w-4" />
              添加
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {EXAMPLES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => addTopic(t)}
                className="rounded-full bg-zinc-100 px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-200"
              >
                + {t}
              </button>
            ))}
          </div>
        </div>

        {/* 主题列表 */}
        <div className="space-y-3">
          {sorted.map((t) => (
            <div key={t.id} className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <div className={cn("h-2 w-2 rounded-full", t.isActive ? "bg-rose-500" : "bg-zinc-300")} />
                    <div className="truncate text-sm font-semibold">{t.name}</div>
                    <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-700">优先级 {t.priority}</span>
                  </div>
                  <div className="mt-1 text-xs text-zinc-500">关闭主题后，首页将不再推送该主题内容</div>
                </div>

                <div className="flex flex-none items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => bumpTopicPriority(t.id, 1)}
                    className="inline-flex items-center gap-2 rounded-xl bg-zinc-100 px-3 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-200"
                  >
                    <ArrowUp className="h-4 w-4" />
                    提升
                  </button>
                  <button
                    type="button"
                    onClick={() => bumpTopicPriority(t.id, -1)}
                    className="inline-flex items-center gap-2 rounded-xl bg-zinc-100 px-3 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-200"
                  >
                    <ArrowDown className="h-4 w-4" />
                    降低
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleTopicActive(t.id)}
                    className={cn(
                      "rounded-xl px-3 py-2 text-sm font-semibold",
                      t.isActive ? "bg-zinc-900 text-white hover:bg-zinc-800" : "bg-white text-zinc-800 ring-1 ring-inset ring-zinc-200 hover:bg-zinc-50",
                    )}
                  >
                    {t.isActive ? "已开启" : "已关闭"}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeTopic(t.id)}
                    className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-4 w-4" />
                    删除
                  </button>
                </div>
              </div>
            </div>
          ))}

          {sorted.length === 0 && (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-6 text-sm text-zinc-600 text-center">
              还没有主题，先添加一个吧
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
