# PRD: 무엇을 · 왜

## 문제
- 작업 0312 뒤 IndexNow 보내기 스크립트가 `@hav/shared` 를 찾지 못해 실패
- 원인: apps/web/src/shared/site.ts 가 `@hav/shared` 를 다시 내보내게 바뀌었는데 워크플로는 npm ci 없이 스크립트를 바로 실행
- 워크플로가 `| tee` 로 종료 코드를 가려 실패해도 success 로 표시

## 목표
- node_modules 없이 `node --experimental-strip-types apps/web/scripts/indexnow.ts` 가 모듈 오류 없이 시작
- 보내는 주소 · 키 · host(https://flapfx.com)는 그대로

## 비목표
- 보호 파일인 .github/workflows/indexnow.yml 수정
- 운영 화면 변경(변경 기록 없음)

## 애매한 곳
- tee 로 실패가 가려지는 문제는 보호 파일이라 이번에 고치지 않고 claude-desktop 에 알림

## 완료 기준
- `bash .agents/checks.sh` PASS
- main 반영 뒤 IndexNow 전체 주소 한 번 실행 · 로그에 "HTTP 200"
