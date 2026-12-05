# PRD: 무엇을 · 왜

## 문제
- 12-04 보안 리포트 npm audit 높음 3건 = ws 취약점 1개 (#538)
- 경로: apps/api 의 wrangler → miniflare → 낡은 ws
- 개발 · 배포 도구만 해당 · 운영 번들에는 없음

## 목표
- wrangler 를 4.171.0 으로 올려 ws 8.23.0 이상
- npm audit 높음 0건
- 사용자 결정: package-lock.json 변경 승인

## 비목표
- 다른 패키지 버전 올리기
- wrangler.jsonc · 워크플로 변경 (필요하면 멈춤)

## 애매한 곳
- lockfile 에 함께 바뀌는 항목은 이유를 기록

## 완료 기준
- [ ] bash .agents/checks.sh PASS
- [x] audit 0 · ws 8.23 이상
- [x] API 타입 검사 · 단위 · dry-run · wrangler dev 실행
- [ ] 머지 뒤 다음 보안 리포트에서 audit 0
