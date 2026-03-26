'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { fetchComments } from '@/lib/api/comments';
import type { Comment } from '@/types/supabase';

/**
 * 특정 게시물의 실시간 댓글 훅
 * - postId가 변경되면 해당 게시물 댓글을 다시 로딩
 * - Realtime으로 새 댓글 즉시 반영
 */
export function useRealtimeComments(postId: string) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!postId) return;

    setLoading(true);
    fetchComments(postId)
      .then(setComments)
      .finally(() => setLoading(false));

    const channel = supabase
      .channel(`realtime_comments_${postId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'comments',
          filter: `post_id=eq.${postId}`,
        },
        (payload) => {
          setComments((prev) => [...prev, payload.new as Comment]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [postId]);

  return { comments, loading };
}
