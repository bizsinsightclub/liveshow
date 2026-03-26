요청하신 **Next.js + Supabase + Vercel** 기반의 실시간 익명 보드 플랫폼 최종 사양서 및 개발/인수인계 가이드입니다. 이 내용을 그대로 `.md` 파일로 저장하여 개발팀에 전달하거나 프로젝트 문서로 활용하실 수 있습니다.

---

# [사양서] 실시간 익명 보드 플랫폼 (Live-Board)

## 1. 프로젝트 개요
* **목적**: 단체 행사 시 별도 가입 없이 100명 이상의 인원이 실시간으로 의견을 게시하고 상호작용하며, 이를 프레젠테이션 화면으로 송출함.
* **핵심 타겟**: 행사 참여자(모바일 접속), 행사 진행자(PC/빔프로젝터 송출).
* **개발 기조**: 완전 익명성 보장, 실시간 동기화(Realtime), 데이터 영구 보관(DB).

---

## 2. 기술 스택 (Tech Stack)

| 레이어 | 기술 | 상세 이유 |
| :--- | :--- | :--- |
| **Frontend** | **Next.js (App Router)** | SSR/CSR 하이브리드 지원 및 Vercel 배포 최적화 |
| **Backend** | **Supabase** | 별도 서버 구축 없이 PostgreSQL DB 및 Realtime 기능 활용 |
| **Hosting** | **Vercel** | GitHub 연동을 통한 자동 배포 및 무료 HTTPS 환경 제공 |
| **Styling** | **Tailwind CSS** | 반응형 디자인(모바일/데스크톱) 신속 구현 |

---

## 3. 핵심 기능 요구사항

### 3.1. 참여자(User) 페이지
* **익명 게시**: 이름/비밀번호 없이 텍스트 기반 카드 작성 (이미지 첨부 선택).
* **실시간 좋아요**: 타인의 글에 '좋아요' 클릭 시 실시간 수치 업데이트.
* **댓글 기능**: 각 게시물에 대한 익명 댓글 작성 및 실시간 리스팅.
* **무설치 접속**: QR 코드 또는 단축 URL을 통한 웹 브라우저 즉시 진입.

### 3.2. 프레젠테이션(Admin) 페이지
* **라이브 뷰**: 새로운 게시물이 올라오면 페이지 새로고침 없이 상단에 즉시 노출.
* **카드 포커스**: 특정 카드를 클릭하면 화면 중앙에 크게 강조하여 발표 지원.
* **게시물 관리**: 부적절한 게시물 발견 시 관리자 권한으로 즉시 삭제.

---

## 4. 데이터베이스 설계 (Supabase SQL)

### 4.1. 테이블 구조
```sql
-- 게시물 테이블 (posts)
create table posts (
  id uuid default uuid_generate_v4() primary key,
  content text not null,
  likes_count int default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 댓글 테이블 (comments)
create table comments (
  id uuid default uuid_generate_v4() primary key,
  post_id uuid references posts(id) on delete cascade,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
```

### 4.2. 실시간(Realtime) 설정
* Supabase 대시보드 내 `Database` -> `Replication` 설정에서 `posts`, `comments` 테이블의 **Realtime 활성화** 필수.

---

## 5. 개발 가이드 (Development Guide)

### 5.1. 환경 변수 설정 (`.env.local`)
Vercel 대시보드와 로컬 환경에 아래 변수를 등록해야 합니다.
```bash
NEXT_PUBLIC_SUPABASE_URL=당신의_서파베이스_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=당신의_서파베이스_익명_키
```

### 5.2. 핵심 로직 예시 (React/Next.js)
```javascript
// 실시간 데이터 구독 예시
useEffect(() => {
  const channel = supabase
    .channel('realtime_posts')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'posts' }, (payload) => {
      setPosts((prev) => [payload.new, ...prev]);
    })
    .subscribe();

  return () => supabase.removeChannel(channel);
}, []);
```

---

## 6. 인수인계 및 운영 가이드 (Maintenance)

### 6.1. 배포 및 업데이트
* **배포**: GitHub 저장소에 코드를 `push`하면 Vercel이 자동으로 빌드 및 배포를 수행합니다.
* **도메인**: Vercel에서 제공하는 기본 도메인을 사용하거나, 필요 시 회사 도메인을 연결합니다.

### 6.2. 행사 종료 후 데이터 관리
* **데이터 백업**: Supabase 대시보드에서 `Table Editor` -> `Export to CSV`를 통해 모든 의견을 엑셀로 저장 가능합니다.
* **데이터 초기화**: 다음 행사를 위해 데이터를 비워야 할 경우, SQL Editor에서 `truncate table posts;` 명령어를 실행합니다.

### 6.3. 트래픽 유의사항
* **무료 티어**: 동시 접속 200명까지 지원되므로 100명 규모의 행사는 충분히 수용 가능합니다. 만약 규모가 커질 경우 Supabase 요금제를 Pro로 상향해야 할 수 있습니다.

---

이 문서를 바탕으로 개발을 진행하시면 패들렛(Padlet) 부럽지 않은 우리만의 실시간 보드를 완성하실 수 있습니다. 혹시 구체적인 프론트엔드 UI 컴포넌트 코드도 필요하신가요? 구체적으로 말씀해 주시면 작성해 드릴게요.