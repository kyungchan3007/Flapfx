# PRD: 무엇을 · 왜

## 배경
- 단계를 줄여 간결하게 설계하다 꼭 필요한 검사까지 빠짐 (#671)
- 연결표로 spec 을 고르는 기능은 있으나 develop PR 은 그 결과를 "build 만"으로 덮어 e2e 를 하나도 안 돌림 (0295)
- 바뀐 기능의 기존 spec 이 main 반영 전까지 어디서도 안 돌아 main 반영 전체 e2e 에서 89개 실패 (PR #669 · 고침 0498)
- main 은 골라서 반영(cherry-pick) · main 조합은 그대로 검사된 적 없음 · 0481 · 0483 을 빼면 깨지는 의존 문제

## 문제 · 목표
- 검사한 코드를 그대로 운영에 올리는 develop 흐름 (Gitflow 와 비슷 · 이슈 #671 본문 그대로)
- 단계마다 무엇을 검사하는지 정하고, 어느 단계도 검사를 잃지 않게
- 목표 흐름
  - 로컬: 단위 · 타입 검사 · lint · 새로 쓰거나 고친 spec 만
  - task → develop PR: 연결표 + 영향 범위 자동 계산으로 고른 spec (넓은 화면 + 휴대폰) · 막음
  - develop 머지 뒤: 전체 e2e · 실패하면 텔레그램 · 알림
  - 운영 반영: develop 한 시점을 통째로 release/날짜 · release 에서 전체 e2e
  - main: 버전 태그 · GitHub 릴리스 (지금 그대로)
  - 어드민: 같은 방식 따로 · admin 브랜치
- Turborepo --affected 로 타입 검사 · lint · 단위 · 빌드를 영향받는 패키지만
- 바뀐 파일을 import 하는 페이지를 의존 그래프로 찾아 그 페이지를 여는 spec 을 연결표에 더함
- 빈틈 막기: 공통 파일(CSS · 레이아웃 · 공통 UI) 변경인데 이어진 spec 이 적으면 그 PR 은 전체 · 흔들린 테스트는 통과로 치지 않음(격리 목록)
- 기능 플래그: 미완성 기능을 코드에서 빼지 않고 값 하나로 끔
- 작업 종류 기준(#348) 은 그대로

## 애매한 곳
- develop 보호 규칙 "Require branches to be up to date before merging" 은 저장소 설정 · 사용자가 켬 (사용자 확인 필요)
- 보호 파일(워크플로 · .agents/scripts · checks.sh) PR 은 harness-approved 뒤 머지 (사용자 확인 필요)
- develop PR 의 고른 spec 시간 상한: 넘으면 smoke ∪ 고른 spec 대신 전체로 넘기지 않고 경고만 (가정 · 막는 검사는 줄이지 않음)
- 흔들림 격리 목록에 오른 spec 은 develop 머지 뒤 전체 e2e 에서는 계속 돌리고 결과만 알림 (가정)
- develop 전용 경로는 main 에 올리지 않음 (사용자 결정 12-07)
  - release:cut 이 develop 통째 위에 "develop 전용 경로 빼기" 커밋 하나를 더함
  - 뺄 목록: rigs/ · .claude/ · HANDOFF.md · AGENTS.md · CLAUDE.md · .agents/specs/ · .agents/orchestration/ · docs/ · storybook/ · 작업표 · 알리기 · 측정 자료 문서 (옛 team.md "develop 에만 두는 것")
  - 이미 main 에 있는 것은 지우지 않음: 그 경로는 main 판 그대로 둠
- 첫 통째 반영 전 main 을 develop 에 한 번 합침 (지난 cherry-pick 으로 갈라진 기록) (가정)
- 텔레그램은 0497 과 같은 비밀값 · 문구 한국어 (가정)

## 완료 기준
- [ ] bash .agents/checks.sh PASS (CI gate)
- [ ] develop 대상 PR 에서 고른 spec 이 넓은 화면 + 휴대폰으로 실제로 돎 (build 만이 아님)
- [ ] 바뀐 파일을 import 하는 페이지의 spec 이 자동으로 더해짐 · 연결표와 합침
- [ ] 공통 파일 변경 · 고르기 실패 · 연결표 밖 화면 파일이면 전체 e2e
- [ ] develop push 뒤 전체 e2e 워크플로 · 실패 텔레그램
- [ ] release/날짜 브랜치를 develop 통째로 만들고 main PR 전체 e2e 를 도는 명령 · 문서
- [ ] release 에 develop 전용 경로가 없음 (main 에 이미 있던 것은 main 판 그대로) · release:cut 단위 테스트로 확인
- [ ] turbo --affected 로 타입 검사 · lint · 단위 (CI checkout 은 기록 충분히)
- [ ] 흔들린 테스트 통과로 치지 않음 · 격리 목록
- [ ] 기능 플래그 한 곳
- [ ] team.md · verdict.md · docs 의 반영 흐름을 새 흐름으로
- [ ] 전체 e2e 4대 샤딩 · 합친 결과로 판정 (develop-e2e · main PR) · 40 ~ 50분 → 10 ~ 15분대 목표 (사용자 추가)
- [ ] sdd 의 단계별 검사표에서 지금 있는 검사 중 빠지는 것 0
