# SDD — 어떻게

> 요구사항: [prd.md](prd.md) · 설계 원본 #550

## 접근
- `storybook/` 은 독립 npm 프로젝트(자기 lockfile) · 부품은 상대 경로 별칭(`@hav/ui` → `../packages/ui/src`) · `@hav/shared` 도 별칭
- 프레임워크: `@storybook/react-vite` (PR 1 · 2 공통) · Next 의존 부품은 PR 2 에서 결정
- 스토리 위치: `storybook/<층>/stories/<부품 폴더>/<이름>.stories.tsx` (부품 쪽 패키지를 건드리지 않음 · 루트 lockfile 보호)
- 테스트: `@storybook/addon-vitest` 프로젝트 · 브라우저 모드 · 크롬 하나
- 루트 명령: `storybook:ui` = `node scripts/storybook.mjs ui` 류(설치 확인 → 안내 · 실행)
- 색 검사: `raw-color.mjs` SKIP 에서 stories 빼고 대상에 `storybook/**` · 예외 없음
- 커밋 전: lint-staged 에 `storybook/**/*.{ts,tsx}` → storybook 폴더 eslint 설정(루트 공용 규칙 조각 재사용)
- 푸시 전: 바뀐 파일이 `storybook/**` 뿐이면 건너뜀 · 아니면 기존대로(turbo 는 storybook 을 모름)

## PR 2 결정 (lead)
- Next 의존(`next/link` · `next/navigation`): `@storybook/nextjs-vite` 대신 Vite 별칭으로 가벼운 가짜(`storybook/web/mocks/` · Link → a · 주소 훅 → 고정 값) · 세 스토리북이 같은 react-vite 틀 유지 · 설치 한 벌 늘지 않음
- `seo/analytics-script.tsx` · `seo/json-ld.tsx`: 화면 없음 → 스토리 대상 아님 · 13개
- 운영 테마: `apps/web` 전역 스타일(globals.css) · Pretendard · 어드민: `.adm` 틀 · admin.css · admin-colors.css · IBM Plex
- 데이터 묶인 부품은 스토리 안 가짜 값(args)으로 · 실제 API 호출 없음

## PR 3 결정 (lead)
- 층 표에 테마로 불러오는 파일(짧은 고정 목록): web 전역 globals.css → web · pretendard.css · public/fonts → ui · web(ui 스토리북도 불러옴) · 어드민 전역 globals.css → admin
- 위치: 게이트(.agents/checks.sh)에 "부품 검증" 단계 · CI PR 대상이 develop 일 때만 · 바뀐 파일(origin/$GITHUB_BASE_REF...HEAD)로 층 고르기는 순수 함수 스크립트(.agents/scripts/storybook-select.mjs · #550 표) · 해당 없으면 "부품 검증 없음" 한 줄
- 층 표: packages/ui/** 는 ui · apps/web/src/shared/** 는 web · apps/admin/src/shared/ui/** 는 admin · storybook/<층>/** 는 그 층 · storybook/ 공통(package.json · lock · 공용 설정)은 셋 다
- 실행: storybook/ 에서 npm ci 뒤 고른 층의 vitest 스토리 프로젝트 · 폭은 #550 표(ui · web 320 · 375 · 768 · 1280 · admin 375 · 1280) · 크롬 하나 · 실패하면 gate FAIL
- 브라우저: CI 에 Playwright 크롬이 없으면 이 단계에서만 설치
- 로컬: 같은 실행을 루트 명령(storybook:test 류)으로
- quiet-paths.mjs 에 storybook/ (운영 e2e 불필요)
- 시간: 첫 CI 실측을 #550 댓글로

## PR 4 결정 (lead)
- main 반영: team.md 129~133행 "고른다" · "main 에는 … 없다" 줄에 `storybook/` 추가(작업 기록 · docs 와 같은 방식) · 게이트가 main 에서 storybook/ 없으면 부품 검증을 건너뛰는지 확인(PR 3 은 develop 대상만이라 이미 건너뜀)
- verdict.md: 판정표에 "부품 검증(develop PR · 바뀐 층만 · 머지 막음)" 한 줄
- docs/architecture.md: "스토리북" 절(구조 · 설치 한 벌 · 층 표 · 브랜치 전략 · 승격 규칙) · #550 링크
- README 개발 명령: storybook:ui · storybook:web · storybook:admin · storybook:test 한 줄씩
- rig.template.yaml: team.md 와 같은 내용이 있으면 맞춤

## 대안 · 트레이드오프
- 패키지 안 `.storybook`: 루트 lockfile 바뀜 → #550 결정대로 `storybook/`
- Chromatic: 유료 · 쓰지 않음

## 파일 계획
- storybook/**
- package.json
- scripts/storybook.mjs
- .gitignore
- .lintstagedrc.mjs
- .husky/**
- .agents/scripts/raw-color.mjs
- .agents/scripts/raw-color.test.mjs
- .agents/scripts/precommit-scan.mjs
- .agents/scripts/precommit-scan.test.mjs
- .agents/scripts/quiet-paths.mjs
- .agents/scripts/storybook-select.mjs
- .agents/scripts/storybook-select.test.mjs
- .agents/scripts/harness.test.mjs
- .agents/checks.sh
- .github/workflows/**
- packages/config/**
- apps/web/src/checks/no-raw-color.test.ts
- docs/architecture.md
- README.md
- .agents/orchestration/team.md
- .agents/orchestration/verdict.md
- rigs/hav/rig.template.yaml
- .agents/specs/0455-storybook/**
- .agents/orchestration/TASKS.md

## 계획 밖 변경 이유
- apps/admin/src/shared/ui/shell/admin-shell.tsx: PR 2 접근성 위반 고침(찾기 버튼 이름)
- apps/admin/src/shared/ui/shell/palette.tsx: PR 2 접근성 위반 고침(결과 0건 안내를 listbox 밖 role=status)
- apps/admin/src/shared/ui/admin.css: PR 2 같은 고침의 빈 목록 숨김 스타일
- `palette.tsx` · `admin.css`: 결과 0건일 때 listbox 에 option 이 없던 위반(aria-required-children) → 안내를 목록 밖 role=status 로 · 빈 목록은 hidden (lead 결정)
- `admin-shell.tsx` 찾기 버튼: 스토리북이 찾은 위반(label-content-name-mismatch) → aria-label 을 지워 보이는 글(찾기 + 단축키)이 이름 (lead 결정)
- packages/ui/src/hooks/side-panel/use-side-panel.ts: 패널 ref 타입을 HTMLDivElement 로(부품 aside → div 에 맞춤 · 타입 단언 없애기 · lead 지시)
- `packages/ui/src/components/layout/side-panel.tsx`: 스토리북이 찾은 접근성 위반(`aria-allowed-role` · aside + role="dialog")을 부품에서 고침 → 열린 패널을 div 로 · 패널 ref 타입도 `use-side-panel` 에서 HTMLDivElement 로 (lead 결정 · 닫힌 채 미리 그리는 `aside hidden` 은 role 이 없어 그대로)

## 위험
- 루트 lockfile 이 바뀜 → PR 마다 `git diff origin/develop -- package-lock.json` 0 확인
- React 두 벌 → dedupe · 렌더 확인
- CI 시간 → PR 3 실측

## 검증 계획
- test: PR 마다 루트 lockfile 0 · 렌더 · a11y · play · 캡처 · (PR 3) 바뀐 층에서만 도는지 · gate

## 계획과 달라진 점
- PR 3: 폭별은 층 · 폭마다 vitest 를 한 번씩(`VITE_STORY_WIDTH` → preview 의 처음 화면 폭) · ui 4 · web 4 · admin 2 번 · 설정은 한 곳 유지
- PR 3: 실행은 `scripts/storybook.mjs test`(게이트 · `npm run storybook:test` 가 같이 씀) · workflow 는 npm 캐시에 storybook lockfile 만 더함
- 바닥 고정 환율 띠 기본 스토리만 axe `color-contrast` 하나를 끔(다른 규칙은 계속 막음): 색 대비는 #551 에 있는 항목 · 색은 시안 먼저(사용자 결정) (lead 결정)
- 설치 판: storybook 11.0.2 · vite 8 · vitest 5.0.5 · playwright 1.64.1 (크롬 헤드리스) · 부품이 쓰는 @base-ui/react · motion · country-flag-icons 도 storybook/ 에 설치(한 벌만 쓰게 dedupe)
- 글꼴: IBM Plex Sans KR 은 @fontsource(사이트는 next/font) · Pretendard 는 apps/web 의 css · public/fonts 를 그대로 읽음
- 검사는 움직임 줄이기 설정으로 돎(나타나는 중간 색을 접근성 검사가 읽지 않게)
- 커밋 전 ESLint 는 `storybook/eslint.config.mjs` 를 루트 설치로 돌림
- PR 2: `@hav/shared/*` 별칭은 그 패키지 exports 에서 만듦 · `zod` · IBM Plex Mono 를 storybook/ 에 더 설치 · 어드민 부품은 상대 경로로 가져옴(`@/` 는 층마다 그 앱 src) · OutageNotice 는 지금 장애가 없어 빈 상태 하나
