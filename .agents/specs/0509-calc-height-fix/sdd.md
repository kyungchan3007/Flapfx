# SDD — 어떻게 (작업 0509)

> 요구사항: [prd.md](prd.md)

## 접근
- `calc-result.tsx` 큰 금액 줄: 390 이하 높이를 `longBig` 에 따라 나누지 않고 하나(`max-[391px]:h-[2.8125rem]`)로 · 긴 금액은 지금처럼 `fitVars(big, "1.75rem")` 로 글자만 줄임
- 긴 금액 글자가 그 칸 안 세로 가운데에 오도록 필요하면 정렬만 맞춤
- 작업 종류: 밀림 없음 조건을 지키는 버그 수정 · 이미 있는 기능 테스트(`calc-big-total.spec.ts`)가 실패 중이라 새 테스트 없음
- 담당: builder 구현 · test 는 바뀐 spec 이 없어 로컬 e2e 없음 · CI 가 연결표(import-calc → calc-big-total)로 고름

## 대안 · 트레이드오프
- 테스트 허용 차를 늘림: 조건을 깨는 것이라 하지 않음
- 긴 금액 높이(2.1875rem)에 맞춤: 짧은 금액 글자가 잘릴 수 있음

## 파일 계획
- apps/web/src/features/import-calc/calculator/calc-result.tsx
- .changeset/*.md (운영 화면 수정 · @hav/web patch)
- .agents/specs/0509-calc-height-fix/**

## 계획 밖 변경 이유

## 위험
- 긴 금액 글자가 더 큰 칸 안에서 위아래로 떠 보일 수 있음 · 미리보기에서 사용자가 봄
- D1: 실행 횟수 비례 구조 없음

## 검증 계획
- CI develop PR: 고른 spec 에 calc-big-total · 넓은 화면 + 휴대폰
- PR 최신 커밋 gate COMPLETED + SUCCESS

## 계획과 달라진 점
