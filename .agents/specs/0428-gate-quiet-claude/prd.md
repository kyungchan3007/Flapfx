# PRD: 무엇을 · 왜

## 문제
- main 정리 PR #542(rigs/ · .claude/ · .tmp-r2.json 삭제)가 전체 e2e 로 판정 · 게이트가 오래 걸림
- 원인: e2e 불필요 목록에 .claude/ · .tmp 경로 없음
- 같은 목록이 e2e-needed.mjs · lockfile-impact.mjs 두 곳에 따로 있어 어긋날 수 있음
- develop 에 작업 0365 때 실수로 커밋된 Playwright 결과 .tmp-r2.json 남음

## 목표
- 두 목록에 .claude/ · .tmp 로 시작하는 경로 추가 (경로 맨 앞만)
- 목록을 한 곳에서 가져다 쓰게 정리
- .tmp-r2.json 삭제

## 비목표
- e2e 테스트 추가

## 애매한 곳
- `.tmp` 접두는 .tmp/ 폴더와 .tmp-* 파일 모두 포함 · .tmpl 같은 이름도 걸림 (가정: 요청 범위 그대로)
- 머지 시점: 사용자 결정에 따라 사람 승인 뒤에만 머지

## 완료 기준
- [ ] bash .agents/checks.sh PASS (harness-approved 라벨 뒤 새로 돈 gate)
- [ ] 사람 승인 뒤 develop 머지
