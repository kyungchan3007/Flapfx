# 계획

## 무엇을 · 왜
- main 반영(2026-12-04) 준비 중 main 조건(.agents/orchestration · .claude · storybook 없음)에서 하네스 테스트 5개 실패
- 0451 · 0452 · 0453 테스트가 팀 문서(team.md) · .claude/settings.json 을 읽음 · main 에는 그 파일을 올리지 않음
- 그 파일이 없으면 해당 테스트만 건너뜀 (0427 · 스토리북 PR 4 와 같은 방식)

## 애매한 곳
- 건너뛰는 조건은 파일 없음뿐 · develop 에서는 그대로 검사 (확인됨: develop 35 pass · main 조건 238 pass 0 fail)

## 파일 계획
- .agents/scripts/dup-report.test.mjs
- .agents/scripts/precommit-scan.test.mjs
- .agents/scripts/structure-rules.test.mjs
- .agents/specs/0458-main-skip-team-files/**

## 계획 밖 변경 이유

## 완료 기준
- [x] develop 조건 세 파일 35 pass
- [x] main 조건 하네스 238 pass · 0 fail
- [ ] bash .agents/checks.sh PASS (CI)

## 허점
- 0451~0453 이 main 에 없는 파일을 읽는 테스트를 넣을 때 main 조건을 확인하지 않음 · main 반영 때 처음 드러남
