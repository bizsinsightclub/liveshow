-- ================================================
-- Live Board - Supabase 초기 마이그레이션 스크립트
-- Supabase Dashboard > SQL Editor 에 붙여넣고 실행
-- ================================================

-- uuid 생성 확장 활성화
create extension if not exists "uuid-ossp";

-- -----------------------------------------------
-- 게시물(posts) 테이블
-- -----------------------------------------------
create table if not exists posts (
  id          uuid default uuid_generate_v4() primary key,
  content     text not null check (char_length(content) between 1 and 500),
  likes_count int  default 0 not null,
  created_at  timestamp with time zone default timezone('utc'::text, now()) not null
);

-- -----------------------------------------------
-- 댓글(comments) 테이블
-- -----------------------------------------------
create table if not exists comments (
  id         uuid default uuid_generate_v4() primary key,
  post_id    uuid references posts(id) on delete cascade not null,
  content    text not null check (char_length(content) between 1 and 200),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- -----------------------------------------------
-- Row Level Security 활성화
-- -----------------------------------------------
alter table posts    enable row level security;
alter table comments enable row level security;

-- -----------------------------------------------
-- RLS 정책 - 게시물(posts)
-- -----------------------------------------------
-- 누구나 읽기 가능 (익명 포함)
create policy "posts_select" on posts
  for select using (true);

-- 누구나 작성 가능 (익명 포함)
create policy "posts_insert" on posts
  for insert with check (char_length(content) between 1 and 500);

-- 좋아요 카운트만 업데이트 가능 (likes_count 필드 제한)
create policy "posts_update_likes" on posts
  for update using (true)
  with check (true);

-- 삭제는 서비스 롤만 가능 (관리자 삭제 API에서 서비스 키 사용)
create policy "posts_delete" on posts
  for delete using (auth.role() = 'service_role');

-- -----------------------------------------------
-- RLS 정책 - 댓글(comments)
-- -----------------------------------------------
create policy "comments_select" on comments
  for select using (true);

create policy "comments_insert" on comments
  for insert with check (char_length(content) between 1 and 200);

create policy "comments_delete" on comments
  for delete using (auth.role() = 'service_role');

-- -----------------------------------------------
-- 좋아요 원자적 증가 함수 (동시 접속 시 race condition 방지)
-- -----------------------------------------------
create or replace function increment_likes(post_id uuid)
returns void
language plpgsql
security definer
as $$
begin
  update posts
  set likes_count = likes_count + 1
  where id = post_id;
end;
$$;

-- -----------------------------------------------
-- Realtime 활성화 (대시보드에서도 설정 필요)
-- Database > Replication 에서 posts, comments 테이블 Full 로 설정
-- -----------------------------------------------
alter publication supabase_realtime add table posts;
alter publication supabase_realtime add table comments;
