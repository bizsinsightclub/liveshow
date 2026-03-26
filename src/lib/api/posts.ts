import { supabase } from '@/lib/supabase';
import type { Post } from '@/types/supabase';

/** 최근 게시물 목록 조회 (최신순, 최대 100개) */
export async function fetchPosts(): Promise<Post[]> {
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) throw error;
  return data ?? [];
}

/** 새 게시물 작성 */
export async function createPost(content: string): Promise<Post> {
  const { data, error } = await supabase
    .from('posts')
    .insert({ content: content.trim() })
    .select()
    .single();

  if (error) throw error;
  return data;
}

/** 좋아요 원자적 증가 (RPC 함수 사용으로 race condition 방지) */
export async function incrementLikes(postId: string): Promise<void> {
  const { error } = await supabase.rpc('increment_likes', { post_id: postId });
  if (error) throw error;
}

/** 게시물 삭제 (관리자 전용 — 서비스 롤 필요) */
export async function deletePost(postId: string): Promise<void> {
  const { error } = await supabase
    .from('posts')
    .delete()
    .eq('id', postId);

  if (error) throw error;
}
