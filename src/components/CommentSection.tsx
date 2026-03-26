'use client';

import { useState, useTransition } from 'react';
import { createComment } from '@/lib/api/comments';
import { useRealtimeComments } from '@/lib/hooks/useRealtimeComments';
import { formatRelativeTime } from '@/lib/utils';

interface CommentSectionProps {
  postId: string;
}

/** 댓글 목록 및 입력 섹션 */
export default function CommentSection({ postId }: CommentSectionProps) {
  const { comments, loading } = useRealtimeComments(postId);
  const [input, setInput] = useState('');
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || isPending) return;

    const text = input.trim();
    setInput('');

    startTransition(async () => {
      try {
        await createComment(postId, text);
      } catch {
        setInput(text); // 실패 시 입력 복원
      }
    });
  }

  return (
    <div className="mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800 space-y-2">
      {/* 댓글 목록 */}
      {loading ? (
        <p className="text-xs text-zinc-400">댓글 불러오는 중...</p>
      ) : (
        comments.map((c) => (
          <div key={c.id} className="flex gap-2 text-xs text-zinc-600 dark:text-zinc-400">
            <span className="shrink-0 text-zinc-300 dark:text-zinc-600">│</span>
            <span className="flex-1 leading-relaxed">{c.content}</span>
            <span className="shrink-0 text-zinc-400">{formatRelativeTime(c.created_at)}</span>
          </div>
        ))
      )}

      {/* 댓글 입력 */}
      <form onSubmit={handleSubmit} className="flex gap-2 mt-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="댓글 달기..."
          maxLength={200}
          disabled={isPending}
          className="flex-1 text-xs rounded-full bg-zinc-100 dark:bg-zinc-800 px-3 py-1.5 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-indigo-400 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!input.trim() || isPending}
          className="text-xs text-indigo-500 hover:text-indigo-600 disabled:text-zinc-300 dark:disabled:text-zinc-600 font-medium transition-colors"
        >
          등록
        </button>
      </form>
    </div>
  );
}
