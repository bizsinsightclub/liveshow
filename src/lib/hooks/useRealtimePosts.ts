'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { fetchPosts } from '@/lib/api/posts';
import type { Post } from '@/types/supabase';

/**
 * 실시간 게시물 목록 훅
 * - 초기 로딩 후 Supabase Realtime으로 INSERT/UPDATE 구독
 * - 새 글은 목록 맨 앞에 추가, 좋아요 업데이트는 해당 카드만 갱신
 */
export function useRealtimePosts() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // 초기 데이터 로딩
    fetchPosts()
      .then(setPosts)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));

    // Realtime 구독
    const channel = supabase
      .channel('realtime_posts')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'posts' },
        (payload) => {
          // 새 게시물을 목록 최상단에 추가
          setPosts((prev) => [payload.new as Post, ...prev]);
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'posts' },
        (payload) => {
          // 좋아요 수 업데이트 반영 (해당 카드만 교체)
          setPosts((prev) =>
            prev.map((p) => (p.id === payload.new.id ? (payload.new as Post) : p))
          );
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'posts' },
        (payload) => {
          // 삭제된 게시물 제거
          setPosts((prev) => prev.filter((p) => p.id !== payload.old.id));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return { posts, setPosts, loading, error };
}
