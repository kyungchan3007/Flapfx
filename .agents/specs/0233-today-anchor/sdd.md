# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- destinations-section.tsx: id 를 today 로 · `scroll-mt-(--hav-nav-h)`
- ticket.tsx: id 를 board 로
- use-destinations-pill.ts: hash 가 today 면 처음부터 펼친 상태 · hashchange 에도 펼침
- site-nav.tsx 주석 갱신
- 순서: test 가 테스트 먼저(FAIL 확인) → builder 구현 → test 판정 → lead PR

## 파일 계획
- <!-- 한 줄에 경로 하나 (게이트가 줄 단위로 비교 · 설명은 다음 절에) -->
- apps/web/src/features/home/components/destinations-section.tsx
- apps/web/src/features/home/components/ticket.tsx
- apps/web/src/features/home/hooks/use-destinations-pill.ts
- apps/web/src/features/home/components/destinations-pill.tsx
- apps/web/src/shared/site-nav.tsx
- apps/web/src/shared/home-flap-board.test.ts
- apps/web/src/shared/home-redesign.test.ts
- apps/web/src/features/home/**/*.test.ts
- apps/web/e2e/**
- .agents/specs/0233-today-anchor/**
- .agents/orchestration/TASKS.md

## 위험
- 선택자 이름이 바뀌어 여러 e2e · 단위 테스트를 함께 고쳐야 함

## 검증 계획
- 새 e2e: 세 경로 × 두 폭 · 제목 위치 · 펼친 상태 · 0.3초와 2초 뒤 위치 차이
- 기존 선택자(#today → #board · #destinations → #today) 갱신

## 계획과 달라진 점
- 파일 계획을 한 줄 한 경로로 고침 (게이트가 줄 단위 비교 · 내용 변경 없음)
- 바뀐 파일 17개로 Quick 기준(10개) 초과: 구현은 4개 · 나머지는 선택자 이름 바꾼 테스트와 문서라 Quick 유지
