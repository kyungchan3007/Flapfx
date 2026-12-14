# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- release-cut.mjs 의 DEV_ONLY_PATHS 끝에 ".husky/" 한 개
- isDevOnly · stripPlan 은 그대로 (폴더 접두어 규칙으로 .husky/pre-commit 등이 잡힘)

## 파일 계획
- builder
  - .agents/scripts/release-cut.mjs (보호)
- test
  - .agents/scripts/release-cut.test.mjs (보호 · .husky/ 판정 · main 판으로 되돌림 · develop 에만 있는 훅 빠짐)
  - .agents/scripts/token-record-check.test.mjs (보호 · 계획 밖 · 아래 이유)
- .agents/specs/0564-devonly-husky/**

## 계획 밖 변경 이유
- token-record-check.test.mjs — 반영 브랜치의 훅은 main 판(토큰 검사 줄 없음)인데 이 테스트는 main 으로 따라가 '훅이 검사를 부름' 단언이 main PR CI 에서 실패함 · 팀 문서(.agents/orchestration)가 없는 곳(main)에서는 그 테스트만 건너뜀 (test 가 찾음)

## 위험
- main 에는 토큰 검사 스크립트가 가지만 훅에서 부르지 않음 → 의도대로 (main 에서 직접 커밋하지 않음)
- main 의 훅이 develop 과 달라짐 → main 에서 직접 커밋할 일이 없어 받아들임 (사용자 결정)
- 보호 파일 → 사람 승인

## 검증 계획
- 단위: release-cut.test.mjs
- 리뷰(review 자리) · CI gate

## 허점
- 반영 때 빼야 할 개발용 폴더를 새로 만들어도 목록에 넣는 것을 놓치기 쉬움 (.husky/ 가 그랬음)
