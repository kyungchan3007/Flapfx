# 계획

## 무엇을 · 왜
- `.claude/settings.json` 의 Stop 훅에서 `stop-gate.mjs` 를 뺀다. `korean-gate.mjs` 는 그대로 둔다.
- 이 훅은 2026-10-28 하네스 템플릿과 함께 들어온 장치로, 이 폴더의 어느 세션이든 답을 끝낼 때마다 폴더 전체에 바뀐 파일이 있으면 `bash .agents/checks.sh` 를 돌린다. 로컬에는 PR 대상 브랜치 정보가 없어 Full 작업이면 build + 전체 e2e 까지 돈다.
- 지금 규칙과 맞지 않는다: 완료 = PR 최신 커밋 CI gate (AGENTS.md 규칙 1) · 로컬은 단위 · 타입 검사 · lint · 바꾼 spec 만 (verdict.md "로컬 확인") · 테스트는 test 자리가 맡음. 2026-12-02 에 남은 `.claude/launch.json` 변경 하나 때문에 hav 팀 자리와 다른 세션이 답을 끝낼 때마다 전체 e2e 가 겹쳐 돌았다.
- 스크립트 파일 `.agents/scripts/stop-gate.mjs` 는 지우지 않는다(하네스 자체 테스트가 참조할 수 있음 · 등록만 뺌).

## 애매한 곳
- 없음 (확인됨: 사용자 결정 · Stop 훅 게이트 바로 뺌)

## 파일 계획
- .claude/settings.json
- .agents/specs/0419-stop-gate-off/**
- .agents/orchestration/TASKS.md

## 계획 밖 변경 이유
- 없음

## 완료 기준
- [ ] 사용자가 harness-approved 라벨을 단 뒤 PR CI gate 통과
- [ ] develop 머지

## 허점
- 로컬 Stop 훅이 CI 게이트와 같은 명령을 돌려, 로컬 전체 게이트 금지 규칙과 부딪쳤다. 규칙을 바꿀 때 훅 등록도 함께 점검해야 한다.
- 메인 폴더에 남긴 변경 하나가 모든 세션의 훅 판정에 영향을 줬다(claude-desktop 이 `.claude/launch.json` 을 되돌리지 않음).
