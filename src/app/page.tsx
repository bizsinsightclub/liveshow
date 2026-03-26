/** 참여자(User) 페이지 - 익명 게시물 작성 및 실시간 피드 */
export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <header className="sticky top-0 z-10 bg-white/80 dark:bg-zinc-900/80 backdrop-blur border-b border-zinc-200 dark:border-zinc-800 px-4 py-3">
        <h1 className="text-lg font-bold text-center text-zinc-900 dark:text-zinc-100">
          Live Board
        </h1>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-6">
        {/* TODO: PostForm 컴포넌트 */}
        {/* TODO: PostList 컴포넌트 (실시간 피드) */}
        <p className="text-center text-zinc-500 mt-20">
          구현 준비 중...
        </p>
      </main>
    </div>
  );
}
