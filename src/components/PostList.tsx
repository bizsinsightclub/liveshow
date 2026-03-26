'use client';

import { useEffect, useRef, useState } from 'react';
import PostCard from './PostCard';
import { useRealtimePosts } from '@/lib/hooks/useRealtimePosts';

/**
 * 실시간 게시물 피드
 * - 새 게시물 등장 시 상단 알림 배너 표시
 * - 사용자가 스크롤 내렸을 때만 알림 표시 (이미 최상단이면 그냥 추가)
 */
export default function PostList() {
  const { posts, loading, error } = useRealtimePosts();
  const [newPostIds, setNewPostIds] = useState<Set<string>>(new Set());
  const prevCountRef = useRef(0);

  // 처음 로딩된 게시물 ID 추적 (기존 게시물엔 애니메이션 미적용)
  const initialIdsRef = useRef<Set<string> | null>(null);

  useEffect(() => {
    if (!loading && initialIdsRef.current === null) {
      initialIdsRef.current = new Set(posts.map((p) => p.id));
      prevCountRef.current = posts.length;
    }
  }, [loading, posts]);

  // 새 게시물 감지 → 애니메이션 대상 추가
  useEffect(() => {
    if (initialIdsRef.current === null) return;
    if (posts.length > prevCountRef.current) {
      const newOnes = posts
        .filter((p) => !initialIdsRef.current!.has(p.id))
        .map((p) => p.id);
      if (newOnes.length > 0) {
        setNewPostIds((prev) => new Set([...prev, ...newOnes]));
        newOnes.forEach((id) => initialIdsRef.current!.add(id));
      }
    }
    prevCountRef.current = posts.length;
  }, [posts]);

  if (loading) {
    return (
      <div className="flex flex-col gap-3 mt-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-24 rounded-2xl bg-white/50 dark:bg-zinc-800/50 animate-pulse" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <p className="text-center text-sm text-red-400 mt-10">
        데이터를 불러올 수 없습니다. 새로고침 해주세요.
      </p>
    );
  }

  if (posts.length === 0) {
    return (
      <p className="text-center text-sm text-zinc-400 mt-20">
        아직 게시물이 없습니다. 첫 번째 의견을 남겨보세요!
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3 mt-4 pb-4">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          isNew={newPostIds.has(post.id)}
        />
      ))}
    </div>
  );
}
