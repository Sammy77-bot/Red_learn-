import { Link, NavLink, useLocation } from "react-router-dom";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  searchValue?: string;
  onSearchChange?: (v: string) => void;
};

export default function TopNav({ searchValue, onSearchChange }: Props) {
  const location = useLocation();
  const showSearch = location.pathname === "/";

  return (
    <div className="sticky top-0 z-20 border-b border-zinc-200/70 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        <Link to="/" className="flex items-center gap-2 rounded-xl px-2 py-1 hover:bg-zinc-100">
          <div className="h-8 w-8 rounded-xl bg-rose-500" />
          <div className="leading-tight">
            <div className="text-sm font-semibold">刷着学</div>
            <div className="text-[11px] text-zinc-500">小红书式学习Feed</div>
          </div>
        </Link>

        <div className="ml-auto flex items-center gap-2">
          {showSearch && (
            <div className="hidden w-[360px] items-center gap-2 rounded-2xl border border-zinc-200 bg-white px-3 py-2 shadow-sm md:flex">
              <Search className="h-4 w-4 text-zinc-500" />
              <input
                value={searchValue ?? ""}
                onChange={(e) => onSearchChange?.(e.target.value)}
                placeholder="搜主题/知识点（示例：偏差-方差、配分函数…）"
                className="w-full bg-transparent text-sm outline-none placeholder:text-zinc-400"
              />
            </div>
          )}

          <NavLink
            to="/topics"
            className={({ isActive }) =>
              cn(
                "rounded-xl px-3 py-2 text-sm font-medium transition",
                isActive ? "bg-zinc-900 text-white" : "text-zinc-700 hover:bg-zinc-100",
              )
            }
          >
            主题
          </NavLink>
          <NavLink
            to="/profile"
            className={({ isActive }) =>
              cn(
                "rounded-xl px-3 py-2 text-sm font-medium transition",
                isActive ? "bg-zinc-900 text-white" : "text-zinc-700 hover:bg-zinc-100",
              )
            }
          >
            我的
          </NavLink>
        </div>
      </div>
    </div>
  );
}

