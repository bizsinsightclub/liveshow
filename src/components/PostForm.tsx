'use client';

import { useState, useRef, useTransition } from 'react';
import { createPost } from '@/lib/api/posts';

const MAX_LENGTH = 500;

/** 익명 게시물 작성 폼 — 모바일 하단 고정 */
export default function PostForm() {
  const [content, setContent] = useState('');
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const remaining = MAX_LENGTH - content.length;
  const canSubmit = content.trim().length > 0 && content.length <= MAX_LENGTH && !isPending;

  /** 폼 제출 처리 */
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setError(null);

    startTransition(async () => {
      try {
        await createPost(content);
        setContent('');
        textareaRef.current?.focus();
      } catch {
        setError('게시물 작성에 실패했습니다. 다시 시도해주세요.');
      }
    });
  }

  /** 엔터키로 제출 (Shift+Enter는 줄바꿈) */
  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as unknown as React.FormEvent);
    }
  }

  return (
    <div className="sticky bottom-0 z-20 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border-t border-zinc-200 dark:border-zinc-800 px-4 py-3">
      <form onSubmit={handleSubmit} className="max-w-2xl mx-auto">
        {error && (
          <p className="text-xs text-red-500 mb-2 text-center">{error}</p>
        )}
        <div className="flex items-end gap-2">
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="익명으로 의견을 남겨보세요... (Enter로 제출)"
              rows={2}
              maxLength={MAX_LENGTH}
              disabled={isPending}
              className="w-full resize-none rounded-2xl bg-zinc-100 dark:bg-zinc-800 px-4 py-3 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-400 disabled:opacity-50 transition"
            />
            {/* 글자 수 카운터 */}
            <span
              className={`absolute bottom-2 right-3 text-xs ${
                remaining < 50 ? 'text-red-400' : 'text-zinc-400'
              }`}
            >
              {remaining}
            </span>
          </div>
          <button
            type="submit"
            disabled={!canSubmit}
            className="flex-shrink-0 h-11 w-11 rounded-full bg-indigo-500 hover:bg-indigo-600 disabled:bg-zinc-300 dark:disabled:bg-zinc-700 text-white flex items-center justify-center transition-colors"
            aria-label="게시물 제출"
          >
            {isPending ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                <path d="M3.105 2.288a.75.75 0 0 0-.826.95l1.903 6.32H13.5a.75.75 0 0 1 0 1.5H4.182l-1.903 6.321a.75.75 0 0 0 .826.95 28.9 28.9 0 0 0 15.208-8.757.75.75 0 0 0 0-1.064A28.9 28.9 0 0 0 3.105 2.288Z" />
              </svg>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
