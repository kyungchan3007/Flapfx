# 계획

## 무엇을 · 왜
- 팀 지침(team.md)의 main 반영 절차를 "develop → main fast-forward"에서 "운영에 필요한 것만 골라 올리기"로 바꾼다.
  - main(운영 사이트 · API)은 사람이 확인한 운영 변경만 들어간다. 작업은 develop 에서 따고 main 을 받아서 작업하지 않으므로 main 이 develop 과 달라도 된다.
  - 반영: origin/main 에서 반영용 브랜치(release/YYYY-MM-DD[-n])를 따고 → 고른 운영 변경만 cherry-pick → main 대상 PR(전체 e2e) → 사용자가 바뀐 파일 · gate 결과를 확인하고 머지 → 반영용 브랜치는 머지할 때 지움.
  - 고르는 기준: 운영 코드(apps/web · packages) · API(apps/api) · 의존성 · main 에 있어야 도는 예약 워크플로 · 운영 버전 커밋. develop 에만 두는 것: 훅 · 게이트 · 작업 기록 · 작업표 · 알리기 · 측정 자료 문서.
  - main 반영은 사용자가 말할 때만 한다. lead 는 main 에 직접 머지하지 않는다.
- 어드민(admin)은 따로: gate 통과 뒤 사람 확인 없이 바로 올린다 · fast-forward 를 써도 된다.
- 운영 버전 안내(.changeset/README.md)와 verdict.md 의 "하루 마무리 PR" 표현을 새 절차에 맞춘다.

## 애매한 곳
- 없음 (확인됨: 사용자 결정 12-02)

## 파일 계획
- .agents/orchestration/team.md
- .agents/orchestration/verdict.md
- .changeset/README.md
- .agents/specs/0424-main-reflect-selective/**
- .agents/orchestration/TASKS.md

## 계획 밖 변경 이유
- 없음

## 완료 기준
- [ ] PR CI gate 통과 · develop 머지
- [ ] lead 에게 바뀐 지침을 알림

## 허점
- main 이 develop 과 갈라지면 `git log origin/main..origin/develop` 은 이미 나간 변경도 계속 보인다(cherry-pick 은 커밋 번호가 바뀜). 무엇이 나갔는지는 main 대상 PR 기록으로 본다.
- 게이트의 디자인 PR 판정(design-pr.mjs) · 하루 마무리 표현이 develop → main PR 을 전제로 쓰였을 수 있다. 첫 골라 올리기 PR 에서 판정이 이상하면 따로 고친다.
