/** Supabase 데이터베이스 타입 정의 */
export interface Database {
  public: {
    Tables: {
      posts: {
        Row: {
          id: string;
          content: string;
          likes_count: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          content: string;
          likes_count?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          content?: string;
          likes_count?: number;
          created_at?: string;
        };
      };
      comments: {
        Row: {
          id: string;
          post_id: string;
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          post_id: string;
          content: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          post_id?: string;
          content?: string;
          created_at?: string;
        };
      };
    };
  };
}

/** 게시물(Post) 타입 */
export type Post = Database['public']['Tables']['posts']['Row'];

/** 댓글(Comment) 타입 */
export type Comment = Database['public']['Tables']['comments']['Row'];
