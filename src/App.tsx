import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import Topics from "@/pages/Topics";
import ContentDetail from "@/pages/ContentDetail";
import Profile from "@/pages/Profile";

import { Component, type ReactNode } from "react";

class AppErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; message: string }>
{
  state = { hasError: false, message: "" };

  static getDerivedStateFromError(err: unknown) {
    return { hasError: true, message: err instanceof Error ? err.message : "页面渲染出错" };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-zinc-50">
          <div className="mx-auto max-w-xl px-4 py-10">
            <div className="rounded-3xl border border-zinc-200 bg-white p-6">
              <div className="text-base font-semibold text-zinc-900">页面崩溃了</div>
              <div className="mt-2 text-sm text-zinc-600">{this.state.message}</div>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-5 rounded-2xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white hover:bg-zinc-800"
              >
                刷新重试
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/topics" element={<Topics />} />
          <Route path="/content/:id" element={<ContentDetail />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </Router>
    </AppErrorBoundary>
  );
}
