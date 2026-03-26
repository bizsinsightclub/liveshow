'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useRef, useState } from 'react';
import AdminPostCard from '@/components/admin/AdminPostCard';
import FocusModal from '@/components/admin/FocusModal';
import { useRealtimePosts } from '@/lib/hooks/useRealtimePosts';
import type { Post } from '@/types/supabase';

/**
 * 관리자(프레젠터) 페이지 — 빔프로젝터 송출용
 * - 실시간 카드 그리드
 * - 카드 클릭 시 포커스 모달
 * - 새 게시물 자동 상단 배치 + 글로우 강조
 */
export default function AdminPage() {
  const { posts, loading } = useRealtimePosts();
  const [focusedPost, setFocusedPost] = useState<Post | null>(null);
  const [newPostIds, setNewPostIds] = useState<Set<string>>(new Set());
  const initialIdsRef = useRef<Set<string> | null>(null);

  // 초기 로딩 완료 후 기존 게시물 ID 기록
  useEffect(() => {
    if (!loading && initialIdsRef.current === null) {
      initialIdsRef.current = new Set(posts.map((p) => p.id));
    }
  }, [loading, posts]);

  // 새 게시물 감지
  useEffect(() => {
    if (initialIdsRef.current === null) return;
    const newOnes = posts.filter((p) => !initialIdsRef.current!.has(p.id)).map((p) => p.id);
    if (newOnes.length > 0) {
      setNewPostIds((prev) => new Set([...prev, ...newOnes]));
      newOnes.forEach((id) => initialIdsRef.current!.add(id));
    }
  }, [posts]);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* 헤더 */}
      <header className="sticky top-0 z-10 bg-zinc-900/90 backdrop-blur border-b border-zinc-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-bold tracking-tight">Live Board</h1>
          <span className="text-xs text-zinc-500 font-normal">관리자</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 text-xs text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            실시간 연결
          </span>
          <span className="text-xs text-zinc-500">{posts.length}개</span>
          <a
            href="/admin/qr"
            className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            QR 코드
          </a>
        </div>
      </header>

      {/* 카드 그리드 */}
      <main className="p-6">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-32 rounded-2xl bg-zinc-800/50 animate-pulse" />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <p className="text-center text-zinc-500 mt-32">
            아직 게시물이 없습니다. 참여자들의 의견을 기다리는 중...
          </p>
        ) : (
          <div className="columns-2 md:columns-3 xl:columns-4 gap-4 space-y-4">
            {posts.map((post) => (
              <div key={post.id} className="break-inside-avoid">
                <AdminPostCard
                  post={post}
                  onClick={setFocusedPost}
                  isNew={newPostIds.has(post.id)}
                />
              </div>
            ))}
          </div>
        )}
      </main>

      {/* 포커스 모달 */}
      {focusedPost && (
        <FocusModal post={focusedPost} onClose={() => setFocusedPost(null)} />
      )}
    </div>
  );
}
