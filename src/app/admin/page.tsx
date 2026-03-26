/** 프레젠터(Admin) 페이지 - 라이브 뷰 및 카드 포커스 */
export default function AdminPage() {
  return (
    <div className="flex flex-col min-h-screen bg-zinc-900 text-zinc-100">
      <header className="sticky top-0 z-10 bg-zinc-900/90 backdrop-blur border-b border-zinc-800 px-6 py-4">
        <h1 className="text-xl font-bold">
          Live Board <span className="text-sm font-normal text-zinc-400">Admin</span>
        </h1>
      </header>

      <main className="flex-1 p-6">
        {/* TODO: 실시간 카드 그리드 */}
        {/* TODO: 카드 포커스 모달 */}
        <p className="text-center text-zinc-500 mt-20">
          관리자 뷰 구현 준비 중...
        </p>
      </main>
    </div>
  );
}
