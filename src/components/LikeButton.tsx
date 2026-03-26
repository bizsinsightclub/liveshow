'use client';

import { useState } from 'react';
import { incrementLikes } from '@/lib/api/posts';

interface LikeButtonProps {
  postId: string;
  initialCount: number;
}

/**
 * 좋아요 버튼 컴포넌트
 * - localStorage로 중복 클릭 방지 (익명이므로 세션 기준)
 * - 낙관적 업데이트로 즉각적인 UI 반응
 */
export default function LikeButton({ postId, initialCount }: LikeButtonProps) {
  const storageKey = `liked_${postId}`;
  const [liked, setLiked] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(storageKey) === '1';
  });
  const [count, setCount] = useState(initialCount);
  const [pending, setPending] = useState(false);

  async function handleLike() {
    if (liked || pending) return;

    // 낙관적 업데이트
    setLiked(true);
    setCount((prev) => prev + 1);
    localStorage.setItem(storageKey, '1');
    setPending(true);

    try {
      await incrementLikes(postId);
    } catch {
      // 실패 시 롤백
      setLiked(false);
      setCount((prev) => prev - 1);
      localStorage.removeItem(storageKey);
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      onClick={handleLike}
      disabled={liked}
      aria-label={`좋아요 ${count}개`}
      className={`flex items-center gap-1.5 text-sm font-medium transition-all ${
        liked
          ? 'text-rose-500 cursor-default'
          : 'text-zinc-400 hover:text-rose-400 dark:text-zinc-500 dark:hover:text-rose-400'
      }`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 20 20"
        className={`w-4 h-4 transition-transform ${liked ? 'scale-125 fill-rose-500' : 'fill-current'}`}
      >
        <path d="m9.653 16.915-.005-.003-.019-.01a20.759 20.759 0 0 1-1.162-.682 22.045 22.045 0 0 1-2.582-2.184C4.132 12.269 2.5 10.175 2.5 7.5a4.5 4.5 0 0 1 8.25-2.519A4.5 4.5 0 0 1 17.5 7.5c0 2.675-1.632 4.769-3.385 6.536a22.049 22.049 0 0 1-2.582 2.184 20.76 20.76 0 0 1-1.181.692l-.019.01-.005.003h-.002a.739.739 0 0 1-.686 0l-.002-.001Z" />
      </svg>
      <span>{count}</span>
    </button>
  );
}
