'use client';

import { useState, useTransition } from 'react';
import { deletePost } from '@/lib/api/posts';
import { formatRelativeTime } from '@/lib/utils';
import type { Post } from '@/types/supabase';

interface AdminPostCardProps {
  post: Post;
  onClick: (post: Post) => void;
  isNew?: boolean;
}

/**
 * 관리자용 게시물 카드
 * - 클릭 시 포커스 모달 오픈
 * - 삭제 버튼 (확인 없이 즉시 삭제)
 * - 새 게시물은 글로우 효과 강조
 */
export default function AdminPostCard({ post, onClick, isNew = false }: AdminPostCardProps) {
  const [isPending, startTransition] = useTransition();
  const [deleted, setDeleted] = useState(false);

  if (deleted) return null;

  function handleDelete(e: React.MouseEvent) {
    e.stopPropagation(); // 카드 클릭 이벤트 차단
    startTransition(async () => {
      try {
        await deletePost(post.id);
        setDeleted(true);
      } catch {
        // 삭제 실패 시 무시 (Realtime이 실제 상태 반영)
      }
    });
  }

  return (
    <article
      onClick={() => onClick(post)}
      className={`relative rounded-2xl p-4 cursor-pointer transition-all hover:scale-[1.02] active:scale-[0.98] ${
        isNew
          ? 'bg-indigo-900/80 border-indigo-500/60 shadow-lg shadow-indigo-500/20 animate-slide-in'
          : 'bg-zinc-800/80 border-zinc-700/60'
      } border backdrop-blur-lg`}
    >
      {/* 새 글 뱃지 */}
      {isNew && (
        <span className="absolute top-2 right-2 text-[10px] font-bold text-indigo-300 bg-indigo-500/20 rounded-full px-2 py-0.5">
          NEW
        </span>
      )}

      {/* 게시물 내용 */}
      <p className="text-sm text-zinc-100 leading-relaxed line-clamp-4 whitespace-pre-wrap">
        {post.content}
      </p>

      {/* 하단 메타 */}
      <div className="mt-3 flex items-center gap-3">
        <span className="flex items-center gap-1 text-xs text-rose-400 font-medium">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5">
            <path d="m9.653 16.915-.005-.003-.019-.01a20.759 20.759 0 0 1-1.162-.682 22.045 22.045 0 0 1-2.582-2.184C4.132 12.269 2.5 10.175 2.5 7.5a4.5 4.5 0 0 1 8.25-2.519A4.5 4.5 0 0 1 17.5 7.5c0 2.675-1.632 4.769-3.385 6.536a22.049 22.049 0 0 1-2.582 2.184 20.76 20.76 0 0 1-1.181.692l-.019.01-.005.003h-.002a.739.739 0 0 1-.686 0l-.002-.001Z" />
          </svg>
          {post.likes_count}
        </span>
        <span className="text-xs text-zinc-500">{formatRelativeTime(post.created_at)}</span>
        <button
          onClick={handleDelete}
          disabled={isPending}
          className="ml-auto text-xs text-zinc-600 hover:text-red-400 disabled:opacity-30 transition-colors"
          aria-label="게시물 삭제"
        >
          {isPending ? '삭제 중...' : '삭제'}
        </button>
      </div>
    </article>
  );
}
