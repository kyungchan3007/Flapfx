# 요청 원문

> 출처: 사용자 → claude-desktop 작업서 `.tmp/fix-three-1203/task.md` (큐 qitem-20261203093237-5afdc6c939d44e51 · 2026-12-03) · 공통 절 + 이 작업 절 그대로

"셋 다 고쳐"
(lead 질문 세 가지: ① 나타나는 줄이 투명한 채 초점을 받음 · #551 에 넣을지 ② spec:new 가 열린 PR · 원격 작업 브랜치 번호까지 보도록 하네스를 고칠지 ③ 320 폭 입력칸 안내 글 잘림 "어디로 가세요? 동남아 도시")

## 순서 (원문)
- 겹치는 파일 없으면 순서 자유 · 한 번에 PR 하나 · gate 통과하면 claude-desktop 에 알림
- 접근성 2차(보류 · 사용자가 새벽에 시작)와 파일이 겹치면 lead 가 순서 정해 알림

## PR B: 작업 번호 겹침 (하네스 · 보호 파일) (원문)
- 문제: `npm run spec:new` 가 로컬 `.agents/specs/` 만 보고 번호를 정함 → 다른 자리(claude-desktop 등)가 원격 브랜치 · 열린 PR 에서 쓴 번호와 겹침 (12-03 두 번: 0434 · 0435 · 0436)
- 고침: `.agents/scripts/new-spec.mjs` 가 다음 중 가장 큰 번호 + 1 로 정함
  - 로컬 `.agents/specs/NNNN-*`
  - 원격 브랜치 `origin/task/NNNN-*` · `origin/admin-NNNN-*` (git fetch 결과 · 네트워크 없으면 로컬만 쓰고 경고 한 줄)
  - 열린 PR 제목 "작업 NNNN:" (gh 가 없거나 실패하면 건너뜀 · 죽지 않음)
- 단위 테스트(`.agents/scripts/harness.test.mjs`)
- 보호 파일(`.agents/scripts/**`) → PR 에 사용자 harness-approved 필요 · PR 올린 뒤 claude-desktop 에 알림
- PR 제목 "작업 NNNN: 패치(버그): spec:new 작업 번호 겹침"

## 공통 (원문)
- 테스트는 test 가 전부 · builder 는 구현 · 타입 검사 · 바꾼 파일 lint · 푸시
- 한 커밋 = 한 단계 · 서명 줄 금지 · PR 본문 짧은 명사형 불릿
