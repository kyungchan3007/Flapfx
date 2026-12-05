# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 스크립트가 SITE_URL 을 가져올 것이 없는 원본 packages/shared/src/site/site.ts 에서 직접 가져옴
- 가져오는 파일이 패키지 이름 없이 상대 경로로만 이어지는지 검사하는 테스트를 test 가 정함(작업 종류 ③)

## 파일 계획
- apps/web/scripts/indexnow.ts (builder)
- apps/web/scripts/indexnow-lib.test.ts 또는 새 검사 파일 (test)
- .agents/specs/0318-indexnow-import/**
- .agents/orchestration/TASKS.md

## 위험
- npm ci 없이 도는 스크립트를 공유 모듈 변경 때 다시 놓칠 위험: 검사 테스트로 막음
- 워크플로 결과가 success 여도 실제 실패일 수 있음: 로그의 HTTP 코드로 확인

## 검증 계획
- 새 검사 테스트 · CI 에서 `bash .agents/checks.sh` PASS
- main 반영 뒤 워크플로 실행 로그 확인

## 계획과 달라진 점
- apps/web/scripts/** 는 builder 범위(apps/web/src/**) 밖이지만 운영 앱 스크립트라 builder 가 수정
