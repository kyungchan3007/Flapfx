# SDD — 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- R1: `packages/config/eslint-rules.mjs`(새 공용 조각) 에 `no-restricted-syntax` 선택자 묶음(`CallExpression[callee.name=/^use(State|Effect|...)$/]` · `MemberExpression` 형 `React.useX` · `fetch`) · files `**/*.tsx` · ignores 테스트 · stories · `packages/config/eslint.mjs` · `apps/web/eslint.config.mjs` · `apps/admin/eslint.config.mjs` 가 같이 씀
- R2 · R3: `.agents/scripts/structure-rules.mjs` 순수 함수(flatHook(path) · barrelOnly(path, text)) → `precommit-scan.mjs` 가 스테이징 파일에 · `checks.sh` 하네스 단계(또는 harness.test)가 저장소 전체에
- R4: 검사 함수 `.agents/scripts/raw-color.mjs`(findRawColors(text, path) · 예외 목록 `.agents/raw-color-allow.json` 이유 필수) · `no-raw-color.test.ts` 가 이 함수로 전체 검사 · `precommit-scan.mjs` 가 바뀐 파일만
- R6: 기존 우회 막기 훅(`hook-bypass-guard.mjs`)에 `git config … core.hooksPath` · `git -c core.hooksPath=` · `--unset core.hooksPath` 추가
- R7: architecture.md "## 코딩 규칙" 절(규칙 4개 · 막는 곳 · 예외 고치는 법)

## 대안 · 트레이드오프
- barrel 을 ESLint 로: 파일 내용 전체 판단이 필요해 경로 검사 쪽이 단순 → 경로 검사
- 색을 stylelint 로: 새 도구 · 의존성 추가 → 기존 테스트 확장

## 파일 계획
- packages/config/**
- apps/web/eslint.config.mjs
- apps/admin/eslint.config.mjs
- .agents/scripts/structure-rules.mjs
- .agents/scripts/structure-rules.test.mjs
- .agents/scripts/raw-color.mjs
- .agents/scripts/raw-color.test.mjs
- .agents/scripts/precommit-scan.mjs
- .agents/scripts/precommit-scan.test.mjs
- .agents/scripts/hook-bypass-guard.mjs
- .agents/scripts/harness.test.mjs
- .agents/raw-color-allow.json
- .agents/protected.txt
- .agents/checks.sh
- package.json
- apps/web/src/checks/no-raw-color.test.ts
- apps/web/src/**/*.css
- apps/web/src/**/*.tsx
- apps/web/src/**/*.ts
- apps/admin/src/**
- packages/ui/src/**
- docs/architecture.md
- .agents/orchestration/team.md
- rigs/hav/rig.template.yaml
- .changeset/*.md
- .agents/specs/0452-coding-rules/**
- .agents/orchestration/TASKS.md

## 계획 밖 변경 이유

## 위험
- 색을 토큰으로 바꾸다 보이는 색이 달라짐 → 같은 값 토큰만 · test 가 바뀐 화면 전후 비교
- 오탐(주석 속 색 · URL 의 #) → 단위 테스트에 통과 예 포함
- 커밋 전 시간 증가 → 바뀐 파일만 · 측정 기록

## 검증 계획
- test: 규칙마다 막힘 · 통과 단위 테스트 · `npm run lint` 전체 · 색 검사 · 커밋 전 시간 · 색 바꾼 화면 전후 · gate

## 계획과 달라진 점
