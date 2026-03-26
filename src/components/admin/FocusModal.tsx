'use client';

import { useEffect } from 'react';
import type { Post } from '@/types/supabase';

interface FocusModalProps {
  post: Post;
  onClose: () => void;
}

/**
 * 카드 포커스 모달 — 발표 지원용 전체화면 표시
 * - ESC 키로 닫기
 * - 배경 클릭으로 닫기
 * - 좋아요 수 크게 강조
 */
export default function FocusModal({ post, onClose }: FocusModalProps) {
  // ESC 키 핸들러
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-8 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-w-3xl w-full rounded-3xl bg-gradient-to-br from-indigo-900 to-violet-900 p-10 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 게시물 내용 — 대형 텍스트 */}
        <p className="text-2xl sm:text-3xl font-semibold text-white leading-relaxed whitespace-pre-wrap break-words">
          {post.content}
        </p>

        {/* 좋아요 수 강조 */}
        <div className="mt-8 flex items-center gap-3">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-7 h-7 text-rose-400">
            <path d="m9.653 16.915-.005-.003-.019-.01a20.759 20.759 0 0 1-1.162-.682 22.045 22.045 0 0 1-2.582-2.184C4.132 12.269 2.5 10.175 2.5 7.5a4.5 4.5 0 0 1 8.25-2.519A4.5 4.5 0 0 1 17.5 7.5c0 2.675-1.632 4.769-3.385 6.536a22.049 22.049 0 0 1-2.582 2.184 20.76 20.76 0 0 1-1.181.692l-.019.01-.005.003h-.002a.739.739 0 0 1-.686 0l-.002-.001Z" />
          </svg>
          <span className="text-3xl font-bold text-rose-400">{post.likes_count}</span>
          <span className="ml-auto text-sm text-indigo-300 opacity-60">ESC 또는 클릭으로 닫기</span>
        </div>
      </div>
    </div>
  );
}
