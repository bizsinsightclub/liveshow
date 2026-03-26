'use client';

import { useState } from 'react';
import LikeButton from './LikeButton';
import CommentSection from './CommentSection';
import { formatRelativeTime } from '@/lib/utils';
import type { Post } from '@/types/supabase';

interface PostCardProps {
  post: Post;
  /** 새로 등장한 카드에 애니메이션 적용 여부 */
  isNew?: boolean;
}

/**
 * 게시물 카드 — Glassmorphism 스타일
 * - 내용, 좋아요, 댓글 수, 상대 시간 표시
 * - 댓글 버튼 클릭 시 댓글 섹션 펼침/접힘
 */
export default function PostCard({ post, isNew = false }: PostCardProps) {
  const [showComments, setShowComments] = useState(false);

  return (
    <article
      className={`rounded-2xl bg-white/70 dark:bg-zinc-800/70 backdrop-blur-lg shadow-sm border border-white/60 dark:border-zinc-700/60 px-4 py-4 transition-all ${
        isNew ? 'animate-slide-in' : ''
      }`}
    >
      {/* 게시물 내용 */}
      <p className="text-sm text-zinc-800 dark:text-zinc-100 leading-relaxed whitespace-pre-wrap break-words">
        {post.content}
      </p>

      {/* 하단 액션 바 */}
      <div className="mt-3 flex items-center gap-4">
        <LikeButton postId={post.id} initialCount={post.likes_count} />

        {/* 댓글 토글 버튼 */}
        <button
          onClick={() => setShowComments((v) => !v)}
          className="flex items-center gap-1.5 text-sm text-zinc-400 dark:text-zinc-500 hover:text-indigo-400 dark:hover:text-indigo-400 transition-colors"
          aria-label="댓글 보기"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
            <path fillRule="evenodd" d="M10 2c-2.236 0-4.43.18-6.57.524C1.993 2.755 1 4.014 1 5.426v5.148c0 1.413.993 2.67 2.43 2.902.848.137 1.705.248 2.57.331v3.443a.75.75 0 0 0 1.28.53l3.58-3.579a.78.78 0 0 1 .527-.224 41.202 41.202 0 0 0 5.183-.5c1.437-.232 2.43-1.49 2.43-2.903V5.426c0-1.413-.993-2.67-2.43-2.902A41.289 41.289 0 0 0 10 2Zm0 7a1 1 0 1 0 0-2 1 1 0 0 0 0 2ZM8 9a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm5 1a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd" />
          </svg>
          <span>댓글</span>
        </button>

        {/* 작성 시간 */}
        <span className="ml-auto text-xs text-zinc-400 dark:text-zinc-500">
          {formatRelativeTime(post.created_at)}
        </span>
      </div>

      {/* 댓글 섹션 (토글) */}
      {showComments && <CommentSection postId={post.id} />}
    </article>
  );
}
