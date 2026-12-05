# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- lib.mjs `baseRef()`: CI 는 `origin/$GITHUB_BASE_REF` 갈림점 · 로컬은 origin/develop → origin/main (protected · scope · stop-gate · e2e 판정이 같은 함수 사용)
- e2e-select.mjs 새로: 바뀐 파일 + 연결표 → none / selected / smoke / full 과 spec · 프로젝트 목록 · 경고
- checks.sh: CI(PR) 에서 고른 결과대로 build + e2e · 로컬은 e2e-select 로 목록만 출력
- e2e-map.json: 모든 e2e spec 을 경로 접두어에 연결 + smoke 목록 (test 관리)
- 순서: test 가 연결표 초안 · 하네스 테스트 먼저 → builder 구현 → lead 가 한 번에 푸시

## 파일 계획
- .agents/checks.sh
- .agents/scripts/lib.mjs
- .agents/scripts/e2e-needed.mjs
- .agents/scripts/e2e-select.mjs
- .agents/scripts/harness.test.mjs
- .agents/e2e-map.json
- .agents/orchestration/team.md
- .agents/orchestration/TASKS.md
- rigs/hav/rig.template.yaml
- .agents/specs/0244-develop-flow/**

## 위험
- 보호 파일(checks.sh · .agents/scripts/**): 사용자 라벨 필요
- 연결표 누락 시 바꾼 기능 e2e 가 빠질 수 있음: 모든 spec 이 연결표에 있는지 하네스 테스트로 막음

## 검증 계획
- 하네스 테스트: 연결표 빠짐 없음 · 고르기 결과 · baseRef 가 대상 브랜치를 따름 · rigs/ 조용한 파일
- 머지 뒤 첫 반영 시간 확인

## 계획과 달라진 점
- 기록 없음
