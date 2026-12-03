# Trace — 과정 기록

> 판단과 이유를 작업하면서 남긴다. 나중에 재구성하지 않는다

| 순서 | 단계 | 한 일 | 판단 · 이유 |
| --- | --- | --- | --- |
| 1 | lead | 작업서 고정 · Full Loop · prd · sdd | 하네스 · 의존성 · 보호 파일 · 팀 규칙이 바뀜 |
| 2 | lead | 경로 검사 범위 좁힘 | `/home/` 단순 검색은 `features/home/` 상대 경로 수백 줄에 걸림 → 앞 글자 조건 |
| 3 | builder | 단계별 커밋 7개 + --no-stash | husky 기본은 node_modules 없는 worktree 에서 조용히 빠짐 → prepare 에서 core.hooksPath · 공용 stash 섞임 막기 |
| 4 | test | c70e8413 확인 통과 | harness 199/199 · 실제 커밋 · 푸시 막힘/통과 · 커밋 전 0.2~1.3초 · 푸시 전 4~9초 · 최근 메시지 200개 걸림 0 · 전체 scan 0건 |

## 허점
- 파일 계획을 "- " 없이 써서 scope-check 가 비어 있다고 봄(0440 계획은 불릿) · 템플릿 주석에 형식이 없음

