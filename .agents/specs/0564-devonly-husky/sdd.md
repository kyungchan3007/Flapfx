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
- .agents/specs/0564-devonly-husky/**

## 위험
- main 의 훅이 develop 과 달라짐 → main 에서 직접 커밋할 일이 없어 받아들임 (사용자 결정)
- 보호 파일 → 사람 승인

## 검증 계획
- 단위: release-cut.test.mjs
- 리뷰(review 자리) · CI gate

## 허점
- 반영 때 빼야 할 개발용 폴더를 새로 만들어도 목록에 넣는 것을 놓치기 쉬움 (.husky/ 가 그랬음)
