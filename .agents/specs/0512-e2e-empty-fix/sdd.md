# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `scripts/e2e.mjs`: 앱마다 `apps/<앱>/e2e/*.spec.ts` 가 하나도 없으면 "▶ e2e — apps/<앱> 건너뜀 (spec 없음)" 을 찍고 다음 앱으로 (playwright 를 부르지 않음 · 실패 아님)
  - spec 이름을 준 경우의 지금 동작(그 spec 이 있는 앱만)은 그대로
- `.agents/scripts/e2e-args.test.mjs`
  - "spec 이름과 함께" 검사: `back-to-top.spec.ts` → 지금 있는 `home.spec.ts`
  - 새 검사: `E2E_APPS=admin` · 인자 없음 → playwright 를 부르지 않고 종료 코드 0 (어드민 e2e 폴더에 spec 이 없는 지금 상태 기준)

## 파일 계획
- scripts/e2e.mjs
- .agents/scripts/e2e-args.test.mjs
- .agents/specs/0512-e2e-empty-fix/**

## 계획 밖 변경 이유

## 위험
- 보호 파일(`.agents/scripts/e2e-args.test.mjs`) → 사람 승인 없으면 gate 실패 · PR 에서 사용자 승인 받음
- 나중에 어드민 spec 을 다시 만들면 새 검사(어드민 건너뜀)가 틀어짐 → 그때 검사를 함께 고침 (테스트 주석에 적음)
- spec 이 없는데 건너뛰어 실수로 e2e 가 "통과"처럼 보일 수 있음 → 건너뜀 줄을 로그에 분명히 찍음

## 검증 계획
- builder: e2e.mjs 고침 · typecheck · 바꾼 파일 lint · 푸시
- test: `node --test .agents/scripts/e2e-args.test.mjs` 로컬 (고친 테스트 파일만) · 푸시
- CI: PR gate (harness · build-e2e 단계 통과 확인)

## 허점
- 0510 이 gate 실패(harness · build-e2e)인 채 머지됨 · develop push 검사는 이 두 길을 타지 않아 develop 이 초록으로 보였음
- spec 을 지울 때 그 spec 이름을 쓰는 하네스 테스트 · 빈 폴더가 되는 앱을 확인하지 않았음
