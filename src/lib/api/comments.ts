import { supabase } from '@/lib/supabase';
import type { Comment } from '@/types/supabase';

/** 특정 게시물의 댓글 목록 조회 (오래된 순) */
export async function fetchComments(postId: string): Promise<Comment[]> {
  const { data, error } = await supabase
    .from('comments')
    .select('*')
    .eq('post_id', postId)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data ?? [];
}

/** 새 댓글 작성 */
export async function createComment(postId: string, content: string): Promise<Comment> {
  const { data, error } = await supabase
    .from('comments')
    .insert({ post_id: postId, content: content.trim() })
    .select()
    .single();

  if (error) throw error;
  return data;
}
