# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 판정(오류 문구 → 종류)은 scripts/admin-token-lib.ts 의 순수 함수, 명령 파일은 출력만
- 해결 안내: 운영에 배포된 버전이 최신이 되게 배포(대시보드 · wrangler versions deploy) 뒤 다시 실행 또는 --versions
- 작업 종류 ③: 판정 함수 단위 테스트

## 파일 계획
- scripts/admin-token.mjs · scripts/admin-token-lib.ts (builder)
- apps/admin/worker/gate/admin-token-lib.test.ts (test)
- .agents/specs/0329-admin-token-preview/** · .agents/orchestration/TASKS.md

## 위험
- wrangler 오류 문구가 바뀌면 판정을 놓칠 가능성: 여러 표현을 넓게 판정
- 0326 은 실제 Cloudflare 상태(미리보기만 최신)로 비밀값 넣기를 돌려 보지 않음

## 검증 계획
- 판정 함수 단위
- CI gate

## 계획과 달라진 점
- scripts/** 는 builder 범위 밖이지만 0326 관리 명령의 이어짐이라 lead 가 builder 에게 맡김
