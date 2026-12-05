# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- .agents/dep-roles.json: 빌드 도구 · 검사 도구 · 운영 워크스페이스 목록 한곳 · 보호 목록에 추가
- lockfile-impact.mjs: 갈림점과 PR 의 lockfile 비교 → 바뀐 패키지 → 거슬러 오르기 → { needed, reason }
- e2e-needed.mjs · e2e-select.mjs: .github/** · scripts 줄만이면 불필요 · 의존성은 lockfile-impact 로 · full-e2e 라벨이면 전체
- build-compare.mjs: 갈림점 · PR 두 상태로 사이트 정적 결과 · API Worker dry-run 묶음 빌드 · 파일 목록 + 해시 비교 · 빌드마다 바뀌는 값 제외 · 다르거나 실패면 전체 · main 대상 PR 에서만
- checks.sh: 판정 이유 한 줄 · main 대상 PR 에서 develop 전용 작업 기록을 요구해 막히는 검사 건너뜀
- 순서: test 먼저(FAIL 확인) → builder 구현 → test 로컬 확인 · 결과물 비교도 같은 순서

## 파일 계획
- .agents/dep-roles.json
- .agents/scripts/lockfile-impact.mjs
- .agents/scripts/lockfile-impact.test.mjs
- .agents/scripts/build-compare.mjs
- .agents/scripts/build-compare.test.mjs
- .agents/scripts/e2e-needed.mjs
- .agents/scripts/e2e-select.mjs
- .agents/scripts/harness.test.mjs
- .agents/checks.sh
- .agents/protected.txt
- package.json (test:harness 에 새 테스트 연결)
- .agents/orchestration/verdict.md
- .agents/orchestration/team.md
- .agents/specs/0425-gate-impact/**
- .agents/orchestration/TASKS.md

## 위험
- 분류 목록이 낡으면 운영 영향 변경을 놓침 · 목록 밖은 필요로 처리
- 빌드마다 바뀌는 값을 다 빼지 못하면 비교가 늘 "다름"
- 같은 폴더 재빌드 시 turbo 캐시로 잘못 "같음"
- 보호 파일 변경이라 사람 승인 필요

## 검증 계획
- 단위(lockfile): 워크플로 · scripts 줄만 · 검사 도구 아래만 · 운영 라이브러리 아래 · 빌드 도구 아래 · 두 갈래(#528 모양) · 거슬러 오르기 실패 · full-e2e 라벨
- 단위(결과물 비교): 같음 · 파일 하나 다름 · 생김/없어짐 · 빌드 실패 · 바뀌는 값만 다름 · 앱 소스와 의존성 함께 변경
- 단위 · 하네스 · typecheck · lint 로컬
- 실제 #528 전후 상태 빌드 비교 한 번
- PR CI gate

## 계획과 달라진 점
- 실제 빌드 비교에서 빌드마다 바뀌는 값이 차례로 드러나 정규화 추가 · 정규화는 next-size-adjust 태그까지 · 그 밖의 새 차이는 e2e 로 둠
- 게이트가 부르는 compareFromGit 이 정규화 옵션을 넘기지 않는 연결 누락 발견 · 설치 · 빌드 주입 자리를 만들어 게이트 경로 테스트 추가
- 비교용 빌드는 turbo 캐시 오판을 피하려 --force 로 실행
- 이슈 #535 연결
