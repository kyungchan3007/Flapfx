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
| release/날짜 → main PR | 전체 e2e(cherry-pick 조합) | 전체 e2e(develop 통째 + develop 전용 경로 빼기 커밋 · 코드는 develop 에서 돈 조합 그대로 · 4대 샤딩 · 합친 보고서로 판정) · 작업 기록 · 부품(storybook) 은 경로가 없어 건너뜀 유지 | 막음 |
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
- .agents/scripts/release-cut.mjs · release-cut.test.mjs (새 · develop 통째로 release/날짜 + develop 전용 경로 빼기 커밋)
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

## develop 전용 경로 빼기 (사용자 결정 12-07)
- release:cut 순서
  1. origin/develop 에서 release/날짜 브랜치를 뗌 (지금 그대로)
  2. 뺄 경로마다 release 의 내용을 origin/main 판으로 맞춤
     - main 에 없는 파일: 지움
     - main 에 있는 파일: main 판으로 되돌림 (지우지 않음 · develop 의 바뀐 내용만 안 올라감)
  3. 커밋 하나 "운영 반영: develop 전용 경로 빼기" · 바뀐 게 없으면 커밋 없음
- 뺄 목록은 release-cut.mjs 한 곳의 상수 (옛 team.md "develop 에만 두는 것" 그대로)
  - rigs/ · .claude/ · HANDOFF.md · AGENTS.md · CLAUDE.md · .agents/specs/ · .agents/orchestration/ · docs/ · storybook/
  - 작업표 · 알리기 · 측정 자료 문서: 지금 저장소의 실제 경로로 적음 · 없는 이름은 적지 않음
  - 확인 결과(9단계 구현): 작업표 = `.agents/specs/**/task.md` · 알리기 = `docs/marketing/` · 측정 자료 문서 = `docs/geo-measurement.md` · `docs/data-health.md` — 모두 위 폴더 안이라 상수에 따로 적지 않음 (`apps/admin` 의 marketing 폴더는 코드라 대상 아님)
- 경로 계산은 순수 함수 · git 실행부와 나눔
  - `DEV_ONLY_PATHS` (내보냄 · 폴더는 끝에 /)
  - `isDevOnly(path)` → 참/거짓
  - `stripPlan({ developFiles, mainFiles })` → `{ remove: [...], restore: [...] }` (remove = develop 에만 있는 dev 전용 파일 · restore = main 에도 있는 dev 전용 파일 · main 에만 있는 dev 전용 파일도 restore)
  - `releaseFiles({ developFiles, mainFiles })` → release 의 파일 목록 (테스트용)
- team.md 운영 반영 절차: "main 에도 같이 간다" 줄을 빼기 규칙으로 바꿈 (builder · lead 가 확인)
- 단위 테스트: 빼는 경로가 release 파일 목록에 없음 · main 에 있던 것은 main 판 · 운영 코드(apps · packages · .agents/scripts · workflows) 는 develop 판 그대로 · 빈 변경이면 커밋 없음

## 계획 밖 변경 이유
- e2e spec 3개 · .agents/flaky.json (12-07 · PR #674 검사): develop PR 이 전체 e2e 를 처음 돌며 데이터가 바뀐 날 드러난 낡은 기대
  - flights-redesign.spec.ts:106: 항공 · 단체여행의 가장 싼 달이 달라 글자판 값이 "1월 · 11월" · 기대는 달 하나만 셈
  - currency-sidebar.spec.ts:105: 따라오는 검색 띠 아래를 지나는 버튼을 "화면 안"으로 셈 · 바닥 환율 띠처럼 검색 띠 아래부터 셈
  - flights-redesign.spec.ts:157(휴대폰): 흔들림 · 격리 목록(기한 · 사유)
  - flights-window.spec.ts:209(휴대폰): '다시 보기' 덮개 모션 시간 흔들림 · 격리 목록
  - back-to-top.spec.ts:142: 끊은 직후 부드러운 스크롤이 한두 프레임 더 움직여 정확히 150 이 아님 · 넓은 화면 · 휴대폰 일정한 실패 · '멈춘 뒤 값 변화 없음 · 도착 안 함' 으로 기대 고침
- checks.yml 은 바꾸지 않음: storybook 단계는 `storybook/` 이 없으면 건너뛰고(checks.sh `pick_layers` 의 `-d storybook`) 캐시 경로는 일부만 있어도 오류가 아님

## 위험
- develop PR 마다 e2e 가 늘어 PR 이 느려짐 → 고른 spec 만 · 두 프로젝트 병렬 · 상한 넘으면 경고 (줄이지 않음)
- import 그래프가 틀리면 spec 이 빠짐 → 연결표와 합집합 · 그래프 실패하면 전체
- 얕은 checkout 이면 turbo --affected 가 전부 바뀐 것으로 봄 → fetch-depth 0 (지금도 0) · 기준 브랜치 명시
- 흔들림 격리 목록이 커지면 검사가 사라짐 → 목록에 기한 · 사유 · develop 전체 e2e 에선 계속 돎
- develop 통째 반영으로 어드민 · 미완성 기능이 운영에 섞임 → 어드민은 apps/admin 이라 운영 빌드에 안 들어감 · 미완성은 플래그
- 보호 파일 다수 → harness-approved 필요 (사용자)
- release 에 storybook/ 이 없으면 checks.yml 의 storybook/package-lock.json 캐시 경로 · storybook 단계가 깨질 수 있음 → main 대상 PR 에서 경로가 없으면 건너뛰는지 확인 · 안 되면 함께 고침
- docs/ 를 main 판으로 두면 main 의 게이트가 docs 를 읽는 곳에서 옛 내용을 봄 → 게이트가 docs 에 기대는 곳 확인

## 검증 계획
- 스크립트 단위 테스트: 고르기(연결표 · 그래프 · 공통 파일 · 실패 → 전체) · flaky 판정 · release-cut(develop 전용 경로가 release 에 없음 포함)
- release:cut 을 임시 저장소(.tmp)에서 실제로 돌려 빼기 커밋 확인 (push 없음)
- 하네스 테스트: checks.sh 에 develop 분기 "build 만" 이 없음 · develop-e2e.yml 이 있음
- 이 PR 자체가 develop 대상이라 새 고르기로 e2e 가 도는지 CI 로그로 확인
- 머지 뒤 develop push 전체 e2e 실행 확인

## 허점
