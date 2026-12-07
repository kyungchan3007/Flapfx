# SDD: 어떻게

> 요구사항: [prd.md](prd.md) · 기준 이슈 #671

## 접근
- 새로 만들기보다 이미 있는 고르기(e2e-select · 연결표 · lockfile-impact · build-compare)를 살림
  - checks.sh decide 의 develop 분기 "build 만(SKIP_E2E=1)" 을 지우고 selected · smoke 를 실제로 돌림
- 단계 하나씩 커밋 · 커밋마다 검사표의 그 줄을 테스트로 확인
- 일 나눔
  - builder: 스크립트 · 워크플로 · checks.sh · 플래그
  - test: 스크립트 단위 테스트 · 하네스 테스트 · 고르기 결과 기대값
  - lead: prd · sdd · trace · 문서(team.md · verdict.md) · PR

## 단계별 검사표 (지금 → 바뀐 뒤)
| 단계 | 지금 검사 | 바뀐 뒤 검사 | 막음/알림 |
| --- | --- | --- | --- |
| 로컬 커밋 · 푸시 훅 | 바꾼 파일 lint · 타입 검사 · 단위 | 그대로 (turbo --affected 로 영향 패키지만) | 막음 |
| 로컬 e2e | 새로 쓰거나 고친 spec 만 | 그대로 | test 판단 |
| task → develop PR | 작업 기록 · 보호 파일 · 타입 · lint · 하네스 · 단위 · build · 부품(storybook) · e2e 없음 | 같은 것 + 고른 spec(연결표 ∪ import 그래프 페이지 spec · 넓은 화면 + 휴대폰) · 공통 파일 · 고르기 실패 · 연결표 밖이면 전체 · 흔들림 격리 목록 밖 flaky 는 실패 | 막음 |
| develop push (머지 뒤) | 없음 | 전체 e2e(운영 사이트 · 4대 샤딩 · 합친 보고서) · 겹치면 최신만 · 손으로 다시 실행 · 실패하면 텔레그램 | 알림 |
| release/날짜 → main PR | 전체 e2e(cherry-pick 조합) | 전체 e2e(develop 통째 · 이미 develop 에서 돈 조합 · 4대 샤딩 · 합친 보고서로 판정) · 작업 기록 건너뜀 유지 | 막음 |
| main push | 운영 사이트 e2e · 배포 · 릴리스 | 그대로 | 막음 · 배포 |
| admin | admin push 때 어드민 e2e | 그대로 · develop 에서 어드민 파일만 따로 반영 | 막음 |
| 하네스 · 예약 | 반응형 · 보안 · 중복 코드 · 데이터 검증 | 그대로 | 알림 |
- 샤딩(8단계 · 사용자 추가): 넓은 화면 · 휴대폰 두 프로젝트 · 재시도 1 · 흔들림 집계 그대로 · 나눈 결과를 blob 으로 모아 merge-reports 로 하나로 합친 뒤 판정 · 한 조각이라도 실패 · 결과 없음이면 실패
- 빠지는 검사: 없음 (develop PR 은 늘고, 나머지는 그대로)

## 파일 계획
- .agents/checks.sh (보호 · develop 분기 · turbo --affected · flaky 처리)
- .agents/scripts/e2e-select.mjs · e2e-select.test.mjs (보호 · 그래프 보완 · 공통 파일 → 전체)
- .agents/scripts/import-graph.mjs · import-graph.test.mjs (새 · 바뀐 파일 → 페이지 → spec)
- .agents/scripts/flaky.mjs · flaky.test.mjs · .agents/flaky.json (새 · 격리 목록 · flaky 결과 판정)
- .agents/scripts/release-cut.mjs · release-cut.test.mjs (새 · develop 통째로 release/날짜)
- .agents/scripts/harness.test.mjs (보호 · 새 규칙 확인)
- .agents/e2e-map.json (연결표 보완)
- .github/workflows/checks.yml (보호 · develop PR e2e · fetch-depth)
- .github/workflows/develop-e2e.yml (새 · 보호 · develop push 전체 e2e · 텔레그램 · 샤딩)
- .agents/scripts/merge-shards.mjs · 테스트 (필요하면 · 조각 결과 합치기 · 빠진 조각 실패)
- apps/web/src/shared/flags.ts · flags.test.ts (기능 플래그)
- apps/web/playwright.config.ts (flaky 보고 · 샤딩 blob 보고서)
- package.json (release:cut 스크립트)
- .agents/orchestration/team.md · verdict.md
- docs/architecture.md (반영 흐름 절)
- .agents/specs/0499-release-flow/**

## 계획 밖 변경 이유

## 위험
- develop PR 마다 e2e 가 늘어 PR 이 느려짐 → 고른 spec 만 · 두 프로젝트 병렬 · 상한 넘으면 경고 (줄이지 않음)
- import 그래프가 틀리면 spec 이 빠짐 → 연결표와 합집합 · 그래프 실패하면 전체
- 얕은 checkout 이면 turbo --affected 가 전부 바뀐 것으로 봄 → fetch-depth 0 (지금도 0) · 기준 브랜치 명시
- 흔들림 격리 목록이 커지면 검사가 사라짐 → 목록에 기한 · 사유 · develop 전체 e2e 에선 계속 돎
- develop 통째 반영으로 어드민 · 미완성 기능이 운영에 섞임 → 어드민은 apps/admin 이라 운영 빌드에 안 들어감 · 미완성은 플래그
- 보호 파일 다수 → harness-approved 필요 (사용자)

## 검증 계획
- 스크립트 단위 테스트: 고르기(연결표 · 그래프 · 공통 파일 · 실패 → 전체) · flaky 판정 · release-cut
- 하네스 테스트: checks.sh 에 develop 분기 "build 만" 이 없음 · develop-e2e.yml 이 있음
- 이 PR 자체가 develop 대상이라 새 고르기로 e2e 가 도는지 CI 로그로 확인
- 머지 뒤 develop push 전체 e2e 실행 확인

## 허점
