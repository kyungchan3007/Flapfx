# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 라우트(apps/web/src/app/about/page.tsx)는 지금처럼 signals · duty 를 받아 넘김 · metadata description 한 줄만 바꿈
  - 예: "공공 자료로 환전 · 직구 시점을 숫자로 보는 곳 · 숫자 읽는 법 · 자료 출처 · 개인 정보" (명사형 · 한 줄)
- 문구 원본: features/about/criteria.ts 를 새 구성 데이터로 다시 씀 (또는 같은 폴더 about-copy.ts)
  - 섹션 · 링크 카드 · 작은 카드 · 알아 둘 점 · 출처 목록 · 개인 정보를 데이터로
  - 규칙 숫자가 들어가는 문구는 함수로: 신호 규칙 · 면세 한도를 받아 문장을 만듦 (예: `지난 ${windowDays}일과 비교한 오늘 환율` · `싼 쪽 ${cheapAt*100}%`)
  - 신호를 못 받으면(Fetched 실패) 숫자 없는 문장 · 막대는 그리지 않거나 비율 없이 · 지어낸 숫자 금지
  - 막대 비율 = cheapAt · (expensiveAt − cheapAt) · (1 − expensiveAt) · 지금 규칙 0.3 / 0.7 이면 30 / 40 / 30
  - ABOUT_CARDS · fadeRow 는 쓰는 곳이 없어지면 지움 (다른 곳에서 쓰는지 builder 가 확인)
- 화면: features/about/about-page.tsx 는 데이터를 그리기만 (로직 없음)
  - 시안 마크업 구조를 따름 · h1 → h2 → h3 · 섹션마다 aria-labelledby
  - 반복 부품은 @hav/ui 우선 (Title · SectionTitle · 화면 읽기 전용 글 부품이 있으면 그것)
  - 스타일: 시안 CSS 를 Tailwind 클래스 · 토큰으로 옮김 · 같은 모양 반복은 docs/architecture.md "CSS 세 층" 판단 순서 · 값 색 없음 (`.ab-note` 흰 배경 → bg-surface 등 토큰)
  - 900px 두 칸 · 640px 카드 줄 수는 시안 값 그대로 · 공용 화면 폭 기준(작업 0579 breakpoints)에 900 이 없으면 기능 폴더 안에서만 쓰는 값으로 두고 이유 한 줄
  - 링크 카드: hover · focus-visible 테두리 색 · focus-visible 바깥 선 · 화살표 글자는 장식(aria-hidden)
  - 막대 aria-hidden · 같은 뜻 문장을 화면 읽기 전용으로
  - 모션: 지금 FadeUpGroup 을 계속 쓰면 그 부품의 reduced-motion 처리 그대로
- 메뉴(SiteNav page="about") · 바닥(PageFooter + UpdatesLink) 그대로
- 데이터 · API 계약 · 다른 화면 그대로

## 파일 계획
- apps/web/src/app/about/page.tsx (metadata 한 줄 · 넘기는 값 모양은 필요할 때만)
- apps/web/src/features/about/** (about-page.tsx · criteria.ts 또는 새 데이터 파일 · 테스트)
- storybook/web/stories/about/** (새 스토리 · test)
- 기존 about 기대 테스트: storybook/web/stories/shell/** · storybook/web/stories/footer/updates-link.stories.tsx · apps/web/e2e/page-load.spec.ts · resp-audit.spec.ts · apps/web/e2e-responsive/** (깨질 때만 · test)
- .agents/e2e-map.json (스토리 연결이 필요할 때만 · test)
- .changeset/about-redesign-0609.md (등급 확인 뒤)
- .agents/specs/0609-about-redesign/**

## 커밋 경고 판단
- "grid gap-3" 4개 파일 반복: 한 줄짜리 Tailwind 유틸리티 묶음(간격 값 하나)이라 토큰 · 공통 부품으로 올리지 않음 · 기능 폴더에 둠 (CSS 세 층 3층)

## 계획 밖 변경 이유

## 위험
- 규칙 숫자를 화면에 적어 두면 신호 규칙이 바뀔 때 어긋남 → 데이터 함수가 규칙을 받아 만듦 · 단위로 묶음
- 신호 API 가 빌드 때 실패하면 숫자가 빔 → 숫자 없는 문구 · 단위로 묶음
- 270 폭에서 h1 · 링크 카드 · 출처 두 칸 목록 넘침 → 스토리 270 · 360 · 390 넘침 검사 · resp-audit
- 휴대폰 설명 글이 두 줄 → 스토리에서 한 줄 검사 (시안 390 캡처는 모두 한 줄)
- 기존 e2e · 스토리가 카드 8장(criteria-card) · 옛 제목을 기대 → test 가 같은 PR 에서 맞춤
- 디자인 PR 이지만 숫자 계산 함수가 새로 생김 → 동작은 같은 규칙 값을 문장으로 옮기는 것뿐이라 design 라벨 유지 · builder 가 동작이 바뀐다고 보면 lead 에게 알림

## 검증 계획
- 작업 종류: 문구 · 구조 변경 + 사용자 새 조건(휴대폰 한 줄 · 숫자는 원본) → 조건마다 기능 테스트
- 테스트 위치
  - 단위(features/about 옆 *.test.ts): 규칙 숫자를 받아 문장 · 막대 비율을 만드는지 · 신호 실패 때 숫자 없는 문장 · 면세 한도가 rules 값 그대로 · 명사형 끝맺음("음 · 아님 · 없음" 으로 끝나는 문장 없음)
  - 스토리(storybook/web/stories/about/): 270 · 360 · 390 · 1280 넘침 없음 · 휴대폰 설명 글 한 줄 · 제목 순서 · 링크 카드 초점 · 막대 aria-hidden + 화면 읽기 글 · 접근성 검사
  - e2e: 새로 쓰지 않음 (있는 페이지) · 기존 about 기대만 맞춤
  - 시안 측정 스크립트(.tmp/mock-*) 방식으로 따로 재지 않음
- 로컬: 새로 쓰거나 고친 단위 · 스토리만 · 전체는 CI
- 미리보기 1280 · 390 을 운영과 나란히 캡처 (PR 본문)
- 순서: builder 로컬 커밋(기존 테스트가 깨져 푸시 훅에 막힘) → test 가 그 위에서 테스트 · 함께 푸시
- 리뷰: PR 연 뒤 review 한 번

## 허점
-
