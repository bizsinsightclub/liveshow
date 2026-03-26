export const dynamic = 'force-dynamic';

import PostForm from '@/components/PostForm';
import PostList from '@/components/PostList';

/** 참여자 메인 페이지 — 익명 게시물 작성 및 실시간 피드 */
export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-zinc-50 via-indigo-50/30 to-violet-50/20 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950">
      {/* 상단 헤더 */}
      <header className="sticky top-0 z-10 bg-white/70 dark:bg-zinc-900/70 backdrop-blur-xl border-b border-zinc-200/60 dark:border-zinc-800/60 px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <h1 className="text-base font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
            Live Board
          </h1>
          <span className="flex items-center gap-1.5 text-xs text-emerald-500 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            실시간
          </span>
        </div>
      </header>

      {/* 피드 영역 */}
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 pb-36">
        <PostList />
      </main>

      {/* 하단 고정 입력 폼 */}
      <PostForm />
    </div>
  );
}
