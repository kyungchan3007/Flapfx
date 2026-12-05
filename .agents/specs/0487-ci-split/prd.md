# PRD: 무엇을 · 왜

## 문제
- PR 검사(checks.yml)는 gate 작업 하나가 checks.sh 로 모든 검사를 차례로 돌림
- 앞 검사가 실패해도 모든 검사가 끝나야 결과가 보임
- PR 화면에는 gate 한 줄뿐이라 무엇이 실패했는지 실행 기록을 열어야 앎

## 목표
- PR 검사를 작업 단위로 나눠 따로 보이고, 끝나는 대로 결과가 나오게 함 (사용자 결정)
  - prep: 작업 기록 · 보호 파일 · main 푸시 승인 · 판정 값 (npm 설치 없음)
  - typecheck · lint: prep 을 기다리지 않음
  - 단위 test: prep 뒤 (디자인 PR 이면 기능 · 디자인 나눠 돎)
  - build · e2e: prep 통과 · e2e 범위가 none 이 아닐 때 (develop 은 build 만 · main 은 build + 운영 사이트 전체 e2e)
  - 부품 검증(스토리북): prep 통과 · 바뀐 층 있을 때
  - 하네스: 코드 구조 규칙 · 하네스 자체 테스트 · 작업 범위(경고) · 변경 기록(경고)
  - 맨 끝 gate: 모두 모아 하나라도 실패면 실패 · 일부러 건너뛴 작업은 통과 · 이름 gate 그대로 (필수 검사 설정 안 바꿈)
- 검사 내용은 checks.sh 한 곳에만 · 로컬 bash .agents/checks.sh 는 지금처럼 전부 차례로

## 지금 규칙 유지
- 작업 기록 · 보호 파일 실패면 긴 작업(build · e2e · 스토리북) 건너뜀 · typecheck · lint · test 는 돎
- 라벨 이벤트는 harness-approved 일 때만 돎
- ALLOW_PROTECTED 는 보호 파일 검사(prep)에만
- main 대상 PR 은 작업 기록 건너뜀 · main 푸시는 머지한 PR 의 라벨로 승인

## 비목표
- 배포 · 예약 · 보고 워크플로
- 검사 기준 바꾸기
- admin 반영 (develop 머지 뒤 따로)

## 애매한 곳
- 판정 규칙 문서(verdict.md · team.md)의 gate 확인 방법: 규칙 문서는 claude-desktop 이 고침 → 바뀌는 점을 알림 (가정)
- 각 작업 끝 줄: 로그 확인이 되도록 작업마다 결과 줄을 남김 (가정)

## 완료 기준
- [ ] 인자 없는 bash .agents/checks.sh 결과가 지금과 같음 (하네스 모래판 테스트)
- [ ] checks.sh --plan · --step 으로 단계별 실행 · 하네스 테스트로 확인
- [ ] 이 PR 의 CI 가 새 방식으로 돌고 PR 화면에 작업이 따로 보임
- [ ] 일부러 건너뛴 작업이 있어도 gate 통과 · 하나라도 실패면 gate 실패
- [ ] PR 최신 커밋 gate 통과 (보호 파일 · harness-approved 라벨 뒤) · 머지 전 claude-desktop 에 알림
