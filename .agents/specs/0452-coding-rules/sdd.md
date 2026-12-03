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
- barrel 금지(처음 안): 사용자 지적으로 뺌 · 결과물 차이 10~35B 뿐 · 문제는 부수 효과 모듈이고 sideEffects 로 해결 → 12:32 사용자 승인 기준으로 다시: 앱 안 barrel 막기 · 패키지 루트 export * 막기 · 묶음 조건 4개 막기 · 부수 효과 모듈 다시 내보내기는 경고 · ui · shared 에 sideEffects 지정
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
- R3 확정(12-03 12:32 · #570): 앱 안 barrel 막음 · 패키지 루트 `export *` · 묶음 조건 4가지(`barrelProblems`) · 부수 효과 · 3D · 차트 재내보내기는 경고(`barrelWarnings`) · sideEffects: ui `["**/*.css"]` · shared `false` · 지금 barrel 0개 · 아래의 12:28 줄은 이 줄로 대체
- R3 변경(12-03 12:28 사용자 지적): barrel 금지를 빼고, 다시 내보내는 index 가 있으면 가장 가까운 package.json 의 `sideEffects` 필수(`barrelWithoutSideEffects` · 앱 진입점 예외 없음) · 지금 해당 index 0개라 package.json 은 바꾸지 않음 · 위의 '접근' 절 barrelOnly 설명은 이 줄로 대체
- R1: 측정(0건)과 달리 packages/ui 보관 부품 5파일 22건 → lead 결정 B: `**/src/three/**` · `lazy-near.tsx` 예외(role-boundary.test 6 · 13행과 같은 목록 ) → 목록은 `packages/config/kept-parts.json` 한 곳(ESLint · raw-color · role-boundary.test)
- R2 · R3 CI: 게이트에 `structure-rules.mjs` 단계 · 하네스 단계는 `.agents/scripts/*.test.mjs` 전부
- R4: ts · tsx 의 숫자만 3 · 4자리(#214)는 PR 번호로 보고 통과 · 이름 색(white 등)은 검사하지 않음
- R5 토큰으로 바꾼 것: side-panel 가림막 → `--hav-scrim`(`bg-scrim/45`) · line-chart 노랑 꼬리표 3색 → `--hav-sun-ink/wash/line` · month-bars 선 · 그림자 → `--hav-sun-deep` (값 같음)
- R5 어드민: admin.css · how.css 의 값 → 새 `admin-colors.css` 의 `--a-*` 변수(값 같음 · 이 파일만 예외)
- R5 예외: layout(web · admin) · manifest · opengraph(값이 필요) · window-scene.ts · window-art-colors.ts(창 그림 색을 tsx 에서 옮김) · sea.css `.sc-art`(일러스트 그림 색) · bf-hero.css `.bf-paper`(종이 음영 · mask) · baseline 목록 없음
- changeset 없음(보이는 변화 없음)

