# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 세부 값 · 비교 그림 기준은 같은 폴더 handoff.md
- 테스트 먼저 단계 생략 (사용자 결정) · builder 가 한 건 = 한 커밋
- test 는 e2e-select 로 고른 spec + 단위 · typecheck · lint 로컬 실행 · 깨지는 spec 만 고침

## 파일 계획
- <!-- 한 줄 = 경로 하나(범위 검사가 읽음) · 담당: builder 화면 · test 테스트 · lead 문서 -->
- apps/web/src/features/home/**
- apps/web/src/features/import-calc/**
- apps/web/src/features/currencies/**
- apps/web/src/features/travel-price/**
- packages/ui/src/components/motion/rolling-number.tsx
- packages/ui/src/components/flap/**
- apps/web/e2e/**
- apps/web/src/shared/calc-blue.test.ts
- .agents/orchestration/TASKS.md

## 위험
- 작은 판 이음선 수정이 여러 화면 파일에 걸침
- 직구 휴대폰에서 제목 줄 수에 따라 아래가 한 줄만큼 움직임 (의도)

## 검증 계획
- 고른 e2e · 단위 · 미리보기 비교 캡처

## 계획과 달라진 점
- 파일 16개로 Quick 기준 초과: 화면 파일 중 7개가 같은 이음선 한 줄 수정이라 Quick 유지
- calc-blue.test.ts: 직구 머리 min-height 검사를 새 동작으로 수정
- 홈 두 단은 머지 뒤 사용자 결정으로 0247 에서 되돌림
