# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- checks.sh: 대상 develop 이면 build 만 · test:e2e 건너뜀
- e2e-guard.mjs: 로컬 허용 목록을 e2e-select 결과에서 바꾼 apps/web/e2e/*.spec.ts 로 교체
- team.md · verdict.md 규칙 문장 수정

## 파일 계획
- .agents/checks.sh: 대상 develop 이면 build 만 · test:e2e 건너뜀
- .agents/scripts/e2e-guard.mjs: 로컬 허용 = 이 작업에서 바꾼 apps/web/e2e/*.spec.ts
- .agents/scripts/harness.test.mjs: 게이트 · 훅 테스트
- .agents/orchestration/team.md · .agents/orchestration/verdict.md: 규칙 문장
- .agents/specs/0295-develop-no-e2e/**

## 위험
- e2e 실패가 main PR(하루 마무리)에서 한꺼번에 드러나 원인 작업 찾기에 시간 소요: 사용자 감수
- 자주 흔들리는 기존 spec(통화 칩 저장 · 통화 그래프 기간 버튼 · 흐름 기간 칩 · 여행 타이밍 그래프)이 main PR 에서 걸릴 가능성

## 검증 계획
- harness.test.mjs: develop 대상은 build 만 · main 은 전체 · 훅은 바꾼 spec 만 허용
- CI gate PASS · 로그의 건너뜀 표시 확인

## 계획과 달라진 점
- 기록 없음
