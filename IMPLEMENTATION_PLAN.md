# Implementation Plan - Live Board (실시간 익명 보드 플랫폼)

## 프로젝트 개요
패들렛(Padlet) 대체를 목표로 한 실시간 익명 의견 공유 플랫폼.
100명 이상 동시 접속 환경에서 지연 없는 실시간성, 완전 익명성, 데이터 영구 보관을 핵심 가치로 함.

---

## 현재 상태 (초기 구조 완료)

```
liveshow/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # 루트 레이아웃 (한국어, 메타데이터 설정)
│   │   ├── page.tsx            # 참여자 페이지 (스켈레톤)
│   │   ├── admin/page.tsx      # 관리자 페이지 (스켈레톤)
│   │   └── globals.css         # 글로벌 스타일
│   ├── components/             # 재사용 UI 컴포넌트
│   ├── lib/
│   │   └── supabase.ts         # Supabase 클라이언트 설정
│   └── types/
│       └── supabase.ts         # DB 타입 정의
├── claude.md                   # 프로젝트 컨벤션
├── howtobuild.md               # 기획/설계 문서
├── .env.local.example          # 환경변수 템플릿
└── package.json                # Next.js + Supabase 의존성
```

---

## 구현 단계 (총 6단계)

---

### Phase 1: Supabase 백엔드 설정
**목표**: 데이터베이스 및 실시간 인프라 구축

| 작업 | 상세 |
|------|------|
| 1-1. Supabase 프로젝트 생성 | 대시보드에서 새 프로젝트 생성, URL/Key 확보 |
| 1-2. DB 테이블 생성 | `posts`, `comments` 테이블 SQL 실행 |
| 1-3. RLS 정책 설정 | 익명 사용자(anon) 읽기/쓰기 권한 제한 설정 |
| 1-4. Realtime 활성화 | `posts`, `comments` 테이블 Replication을 Full로 설정 |
| 1-5. 환경변수 연결 | `.env.local`에 URL/Key 입력 |

**SQL 스크립트** (준비 완료):
```sql
-- posts 테이블
create table posts (
  id uuid default uuid_generate_v4() primary key,
  content text not null,
  likes_count int default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- comments 테이블
create table comments (
  id uuid default uuid_generate_v4() primary key,
  post_id uuid references posts(id) on delete cascade,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS 활성화
alter table posts enable row level security;
alter table comments enable row level security;

-- 익명 읽기 정책
create policy "누구나 게시물 읽기" on posts for select using (true);
create policy "누구나 댓글 읽기" on comments for select using (true);

-- 익명 쓰기 정책 (insert만 허용)
create policy "누구나 게시물 작성" on posts for insert with check (true);
create policy "누구나 댓글 작성" on comments for insert with check (true);

-- 좋아요 업데이트 정책
create policy "누구나 좋아요 업데이트" on posts for update using (true) with check (true);
```

---

### Phase 2: 참여자 페이지 - 핵심 UI 컴포넌트
**목표**: 모바일 우선 반응형 익명 게시판 UI 구현

**UI/UX 디자인 방향** (ui-ux-pro-max-skill 참조):
- **스타일**: Glassmorphism + Minimalism 혼합 — 유리 효과 카드 + 깔끔한 여백
- **색상**: 따뜻한 중립 톤 (zinc 계열) + 포인트 색상 (인디고/바이올렛)
- **타이포그래피**: Geist Sans (본문) + Geist Mono (시간표시 등)
- **모바일 우선**: 터치 타겟 최소 44px, 하단 입력 고정 패턴
- **마이크로 인터랙션**: 좋아요 클릭 시 파티클 효과, 새 글 슬라이드 인

| 작업 | 파일 | 상세 |
|------|------|------|
| 2-1. PostForm | `components/PostForm.tsx` | 텍스트 입력 + 제출 버튼, 글자 수 제한(500자), 모바일 하단 고정 |
| 2-2. PostCard | `components/PostCard.tsx` | 게시물 카드 (내용, 좋아요 버튼, 댓글 수, 시간) |
| 2-3. PostList | `components/PostList.tsx` | 게시물 피드 (최신순 정렬, 무한 스크롤 고려) |
| 2-4. CommentSection | `components/CommentSection.tsx` | 댓글 입력/목록 (카드 내 펼침/접힘) |
| 2-5. LikeButton | `components/LikeButton.tsx` | 좋아요 버튼 (낙관적 업데이트, 중복 방지는 localStorage) |
| 2-6. 참여자 페이지 조립 | `app/page.tsx` | 위 컴포넌트 조합하여 완성 |

**PostCard 디자인 스펙**:
```
┌─────────────────────────────┐
│  게시물 내용 텍스트...        │  ← Glassmorphism 카드
│                             │     bg-white/60 backdrop-blur-lg
│  ♥ 12   💬 3    2분 전      │     rounded-2xl shadow-lg
└─────────────────────────────┘
```

---

### Phase 3: 실시간 데이터 연동
**목표**: Supabase Realtime을 통한 즉각적 데이터 동기화

| 작업 | 파일 | 상세 |
|------|------|------|
| 3-1. 실시간 훅 | `lib/hooks/useRealtimePosts.ts` | posts 테이블 INSERT/UPDATE 구독 커스텀 훅 |
| 3-2. 댓글 실시간 훅 | `lib/hooks/useRealtimeComments.ts` | comments 테이블 INSERT 구독 |
| 3-3. 게시물 CRUD | `lib/api/posts.ts` | 게시물 생성, 조회, 좋아요 증가 함수 |
| 3-4. 댓글 CRUD | `lib/api/comments.ts` | 댓글 생성, 특정 게시물 댓글 조회 함수 |
| 3-5. 낙관적 업데이트 | PostCard 내 적용 | 좋아요 클릭 시 UI 즉시 반영 → DB 비동기 동기화 |

**실시간 구독 핵심 로직**:
```typescript
// useRealtimePosts.ts 핵심 패턴
const channel = supabase
  .channel('realtime_posts')
  .on('postgres_changes',
    { event: 'INSERT', schema: 'public', table: 'posts' },
    (payload) => setPosts(prev => [payload.new as Post, ...prev])
  )
  .on('postgres_changes',
    { event: 'UPDATE', schema: 'public', table: 'posts' },
    (payload) => setPosts(prev =>
      prev.map(p => p.id === payload.new.id ? payload.new as Post : p)
    )
  )
  .subscribe();
```

---

### Phase 4: 관리자(프레젠터) 페이지
**목표**: 빔프로젝터 송출용 라이브 뷰 구현

**UI/UX 디자인 방향**:
- **스타일**: Dark Mode OLED + Data-Dense Dashboard
- **레이아웃**: CSS Grid 기반 Masonry 형태 카드 배치
- **카드 포커스**: 클릭 시 전체 화면 모달로 확대 (발표 지원)
- **애니메이션**: 새 글 등장 시 상단에서 슬라이드 + 글로우 효과

| 작업 | 파일 | 상세 |
|------|------|------|
| 4-1. AdminPostGrid | `components/admin/AdminPostGrid.tsx` | 반응형 그리드 레이아웃, 새 글 자동 추가 |
| 4-2. AdminPostCard | `components/admin/AdminPostCard.tsx` | 확대 카드 (큰 폰트, 좋아요 수 강조, 삭제 버튼) |
| 4-3. FocusModal | `components/admin/FocusModal.tsx` | 카드 클릭 시 전체화면 포커스 모달 |
| 4-4. 삭제 기능 | `lib/api/posts.ts` 확장 | 관리자 권한 게시물 삭제 (Supabase 서비스 키 또는 별도 RLS) |
| 4-5. 관리자 페이지 조립 | `app/admin/page.tsx` | 위 컴포넌트 조합 + 실시간 구독 연결 |

**FocusModal 디자인 스펙**:
```
┌──────────────────────────────────────┐
│                                      │
│     "여기에 게시물 내용이            │  ← 전체 화면 중앙
│      크게 표시됩니다"                │     text-4xl font-bold
│                                      │     bg-gradient-to-br
│          ♥ 42                        │     from-indigo-900 to-violet-900
│                                      │
└──────────────────────────────────────┘
```

---

### Phase 5: 접근성 및 QR 코드 진입
**목표**: 무설치 즉시 접속 경로 제공

| 작업 | 상세 |
|------|------|
| 5-1. QR 코드 생성 페이지 | `/admin/qr` 경로에 접속 URL QR코드 자동 생성 (qrcode 라이브러리) |
| 5-2. 반응형 최종 점검 | 모바일(375px) ~ 데스크톱(1920px) 전 구간 레이아웃 확인 |
| 5-3. 접근성 점검 | ARIA 라벨, 키보드 네비게이션, 색상 대비 확인 |
| 5-4. 메타 태그 최적화 | OG 이미지, 설명, 파비콘 설정 |

---

### Phase 6: 배포 및 운영
**목표**: Vercel 배포 및 운영 안정성 확보

| 작업 | 상세 |
|------|------|
| 6-1. GitHub 저장소 연결 | 코드 push → Vercel 자동 빌드/배포 |
| 6-2. Vercel 환경변수 설정 | Supabase URL/Key를 Vercel 대시보드에 등록 |
| 6-3. 커스텀 도메인 연결 | (선택) 회사 도메인 연결 |
| 6-4. 모니터링 | Vercel Analytics 활성화, 에러 추적 |
| 6-5. 데이터 관리 매뉴얼 | CSV 백업, 테이블 초기화 절차 문서화 |

---

## 기술적 고려사항

### 성능
- **실시간 연결**: Supabase Realtime은 WebSocket 기반, 100명 동시접속 시 무료 티어로 충분
- **이미지 없음**: 텍스트 기반으로 대역폭 최소화
- **정적 최적화**: Next.js의 SSG/ISR 활용 가능 영역 최대화

### 보안
- **완전 익명**: IP, 디바이스 정보 일절 수집하지 않음
- **RLS**: 행 수준 보안으로 DB 직접 접근 차단
- **XSS 방지**: React의 기본 이스케이프 + 추가 sanitize 적용
- **관리자 접근**: `/admin` 경로는 URL 기반 접근 (추후 비밀번호 보호 가능)

### 확장 가능성
- **이미지 첨부**: Supabase Storage 연동으로 향후 추가 가능
- **투표/설문**: posts 테이블 확장으로 구현 가능
- **다국어**: Next.js i18n 지원으로 확장 가능

---

## 우선순위 요약

```
Phase 1 (백엔드)  →  Phase 2 (참여자 UI)  →  Phase 3 (실시간 연동)
                                                    ↓
Phase 6 (배포)    ←  Phase 5 (접근성/QR)   ←  Phase 4 (관리자 UI)
```

**MVP 범위**: Phase 1~3 완료 시 참여자 측 핵심 기능 사용 가능
**완성 범위**: Phase 4~5 완료 시 발표용 관리자 화면까지 포함
**운영 범위**: Phase 6 완료 시 실제 행사 투입 가능
