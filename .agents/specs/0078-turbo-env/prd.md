# PRD: 무엇을 · 왜

## 문제
- 작업 0076 의 운영 빌드 지키기(mustHave)가 Cloudflare 빌드에서 동작하지 않음
- D1 한도 초과로 API 500 인 동안 "자료 없음" 홈이 운영에 배포됨
- 원인: turbo 엄격 환경 모드가 `CF_PAGES` · `CF_PAGES_BRANCH` 를 next build 에 넘기지 않음

## 목표
- turbo 를 거친 운영 빌드도 API 오류 때 멈춤
- 사용자 결정: 보호 파일(turbo.json) 라벨도 에이전트가 달고 진행

## 비목표
- 이미 배포된 "자료 없음" 사이트 복구는 이 변경 밖 (대시보드에서 되돌리기 필요)

## 애매한 곳
- wrangler 에 Pages 되돌리기 명령이 없어 복구는 Cloudflare 대시보드에서

## 완료 기준
- 로컬 turbo 운영 빌드가 API 500 일 때 실패
- 머지 뒤 main 사이트 빌드가 실패해 배포되지 않음
