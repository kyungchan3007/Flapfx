# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- questions.ts 의 QUESTIONS 끝에 b22 · g30 추가 (번호는 저장 키 · 새 번호만 씀)
- editionOfQuestion: 일반 질문은 g30 부터 3판 (지금 규칙대로면 g30 이 2판으로 잡힘) · 브랜드 b22 는 지금 규칙(b14 이상 = 3판) 그대로
- 머리말에 "2026-12-14 부터 b22 · g30 추가 (작업 0558 · /budget)" 한 줄
- 질문 개수를 손으로 적은 문구 24 → 26
- 어드민 측정 카드 문구는 질문 목록에서 세므로 손대지 않음

## 파일 계획
- builder
  - apps/api/src/features/geo/questions.ts
  - docs/geo-measurement.md (3판 절에 추가 질문 한 줄 · 개수)
  - apps/admin/src/features/how/common/how.ts (문구 24 → 26)
  - apps/admin/src/features/geo/answers/geo-answers.tsx (문구 24 → 26)
  - apps/admin/src/features/log/story/story.ts (문구 24 → 26)
  - docs/project-facts.md (63행 질문 개수만)
- test
  - apps/api/src/features/geo/sync/ask.test.ts (26개 · 브랜드 9 · 일반 17 · g30 · b22 문구)
  - apps/api/src/features/geo/geo.test.ts (g30 · b22 → 3판 · g29 는 2판 그대로)
  - apps/admin/src/features/geo/common/geo-cards.test.ts (개수 문구가 바뀌면)
- .agents/specs/0558-geo-budget-questions/**

## 계획 밖 변경 이유
- docs/project-facts.md 63행 질문 개수 — 어드민 story.test.ts 가 story.ts 의 숫자를 이 문서에서 찾음 · 24 → 26(브랜드 9 · 일반 17) 한 줄만

## 위험
- editionOfQuestion 경계를 잘못 잡으면 g17 ~ g29 의 판이 바뀌어 지난 기록의 판 표시가 틀어짐 → 경계 테스트로 막음
- 측정 JSON(0559)이 이 작업보다 먼저 머지되면 g30 · b22 를 질문 목록에서 못 찾음 → 0559 는 0558 머지 뒤 PR
- 어드민 문구는 admin 브랜치 반영이 따로라 운영 어드민엔 늦게 보임

## 검증 계획
- 단위: ask.test.ts · geo.test.ts · geo-cards.test.ts
- typecheck · lint · CI gate

## 허점
- 질문 개수를 화면 문구 세 곳에 손으로 적어 둠 (질문 목록에서 세지 않음)
