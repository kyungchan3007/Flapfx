# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- lib.mjs 의 비교 기준 계산에서 push 이벤트면 이벤트 파일의 before 사용
- before 가 0000 이거나 저장소에 없으면 예전 규칙(develop 갈림점)으로 되돌아감

## 파일 계획
- .agents/scripts/lib.mjs
- .agents/scripts/harness.test.mjs
- .agents/specs/0434-main-push-base/**

## 위험
- before 커밋이 얕은 checkout 에 없으면 예전 규칙으로 떨어져 같은 실패 재발

## 검증 계획
- harness.test.mjs 에 push · 0000 · 없는 커밋 · PR 경우 추가
- #553 머지 커밋 조건에서 고치기 전후 보호 파일 개수 비교
- PR CI gate · 머지 뒤 main 푸시 gate

## 계획과 달라진 점
- 기록 없음
- 승인 라벨 전달 문제가 남아 작업 0435 로 이어짐
