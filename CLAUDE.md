# CLAUDE.md - 실시간 익명 보드 플랫폼 (Live-Board)

## 1. 프로젝트 개요
* **목표**: 100명 이상 동시 접속 가능한 실시간 익명 의견 공유 플랫폼 개발.
* **핵심 가치**: 지연 없는 실시간성, 완전 익명성, 데이터 정형화.
* **기술 스택**: Next.js (App Router), Supabase (DB & Realtime), Vercel (Hosting), Tailwind CSS.

---

## 2. 주요 빌드 및 실행 명령
* **의존성 설치**: `npm install`
* **로컬 개발 서버**: `npm run dev`
* **프로덕션 빌드**: `npm run build`
* **린트 체크**: `npm run lint`
* **Supabase 타입 생성**: `npx supabase gen types typescript --project-id <project-id> > types/supabase.ts`

---

## 3. 코드 스타일 및 아키텍처 가이드라인

### 3.1. 공통 규칙
* **언어**: TypeScript를 엄격히 적용하며, 인터페이스 정의를 우선함.
* **주석**: 모든 복잡한 로직과 핵심 컴포넌트에는 **한글 주석**을 상세히 작성함.
* **표기법**: 변수와 함수는 camelCase, 컴포넌트와 클래스는 PascalCase를 사용함.
* **제한 사항**: 한국어 용어 뒤에 영어 병기(예: 지능 밀도 (Intelligence Density))를 지양함.

### 3.2. 프론트엔드 (Next.js)
* **구조**: App Router 패턴을 따르며, `/components` 폴더에 재사용 가능한 UI 유닛을 분리함.
* **상태 관리**: 서버 데이터는 Supabase Realtime 구독을 통해 클라이언트 상태와 동기화함.
* **스타일**: Tailwind CSS를 사용하며, 인라인 스타일 대신 유틸리티 클래스 조합을 선호함.

### 3.3. 백엔드 및 보안 (Supabase)
* **RLS(Row Level Security)**: 모든 테이블에 RLS를 활성화하고, 익명 사용자(`anon`)의 권한을 엄격히 통제함.
* **실시간**: 게시물(`posts`)과 댓글(`comments`) 테이블의 Replication 설정을 항상 Full로 유지함.

---

## 4. 서브에이전트 협업 가이드 (Claude Code Context)

| 역할 | 수행 지침 |
| :--- | :--- |
| **Architect** | `CLAUDE.md`의 규칙 준수 여부를 최종 검토하고 전체 파일 구조를 관리함. |
| **UI/UX Builder** | 모바일 우선(Mobile-First) 반응형 설계를 적용하며, 접근성을 준수함. |
| **Supabase Spec** | SQL 마이그레이션 파일을 생성하고 RLS 정책이 누락되지 않도록 감시함. |
| **QA Agent** | 100명 접속 시나리오를 가정한 부하 테스트 코드를 작성하고 실행함. |

---

## 5. 핵심 데이터 구조 (참조용)

### Posts 테이블
* `id` (uuid, PK)
* `content` (text, 필수)
* `likes_count` (int, 기본값 0)
* `created_at` (timestamptz)

### Comments 테이블
* `id` (uuid, PK)
* `post_id` (uuid, FK)
* `content` (text, 필수)
* `created_at` (timestamptz)

---

## 6. 운영 및 유지보수
* 새로운 기능을 추가하기 전 반드시 `CLAUDE.md`를 먼저 업데이트하여 컨텍스트를 동기화함.
* 행사 종료 후 데이터는 CSV로 추출하며, 테이블 초기화 시에는 `truncate` 명령어를 사용하여 시퀀스를 정리함.