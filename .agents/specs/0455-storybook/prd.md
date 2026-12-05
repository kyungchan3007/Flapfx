# PRD: 스토리북 도입 (작업 0455 · Full · PR 4개)

> 원본 설계 #550 (본문 · 댓글 2개) · 묶음 #570 ④ · main 반영 없음

## 문제
- MVP 때 부품을 화면에 붙인 뒤에야 확인 · 부품 단위로 상태별 확인할 수단 없음
- CI 는 바뀐 파일 기준 검사인데 부품 검증 단계가 없음

## 목표
- 부품을 화면에 붙이기 전에 상태별로 확인 · develop PR 에서 바뀐 층만 자동 검증
- 운영 결과물과 분리는 폴더(`storybook/`) · 설치 한 벌 · 루트 lockfile 변경 없음

## PR 1: 설치 + 범용(ui) 스토리북 (브랜치 task/0455-storybook-ui)
- R1 `storybook/package.json` · `storybook/package-lock.json` 한 벌 · npm 워크스페이스 밖 · 루트 `package-lock.json` 변경 0
- R2 `storybook/ui/.storybook` · 테마 `packages/ui/src/tokens.css` · 사이트 글꼴 · 경로 별칭 · Vite `resolve.dedupe` (react · react-dom)
- R3 `packages/ui/src/components/` 부품 31개 스토리 · 상태 기본 · 빈 값 · 오류(해당하는 것만)
- R4 애드온 a11y · vitest(지금과 같은 vitest) · 유료 서비스 없음
- R5 루트 `npm run storybook:ui` · 설치 안 돼 있으면 안내 한 줄
- R6 코딩 규칙: `*.stories.tsx` 는 tsx 로직 금지 예외(0452 그대로) · 색 토큰 검사는 스토리에도(지금 raw-color 가 stories 를 건너뜀 → 적용 · `storybook/**` 대상 추가) · 실제로 걸리는지 확인
- R7 husky: 커밋 전 검사는 `storybook/**` 포함(ESLint 설정이 워크스페이스 밖 파일에도 걸리게) · 푸시 전 검사는 `storybook/` 제외
- R8 `.gitignore` 에 스토리북 빌드 결과물

## PR 2: 운영 · 어드민 스토리북
- R9 `storybook/web` · `apps/web/src/shared/**` 부품 15개 · 운영 전역 스타일 · Pretendard · Next 의존 부품 처리(lead 결정 · 기록) · 화면 없는 `seo/*` 제외 · 이유 기록
- R10 `storybook/admin` · `apps/admin/src/shared/ui/**` 7개 · `.adm` 틀 · `admin.css` · IBM Plex
- R11 `storybook:web` · `storybook:admin`

## PR 3: gate 부품 검증 (바뀐 파일 기준)
- R12 바뀐 층의 스토리북만 (#550 표) · 스토리 렌더 · play · a11y 위반 0 · 폭별 · 크롬 하나 · 머지 막음
- R13 시간 실측 → #550 기록 · `quiet-paths.mjs` 에 `storybook/` · main PR 은 자연히 건너뜀

## PR 4: 문서 · 반영 절차
- R14 main 반영 절차에 `storybook/` 제외 · `docs/architecture.md` 구조 · 브랜치 전략 · 부품 검증 · README `storybook:*` · 승격 규칙

## 비목표
- 화면 비교(스크린샷 기준) · 스토리북 배포 주소 · `features/*` 부품

## 애매한 곳
- #550 과 다르게 해야 하면 먼저 알림
- Next 의존 부품 처리 방식(lead 결정: Vite 별칭 가짜)
- 보호 파일(`.agents/scripts/**` · `.agents/checks.sh` · `.github/workflows/**`) 변경이라 PR 마다 사람 harness-approved 필요
- 사용자 결정: main 에 `storybook/` 올리지 않음 · develop 머지까지

## 완료 기준 (PR 마다)
- 루트 lockfile 변경 0 · 렌더 · a11y · play · 로컬 실행 캡처 한 장 · gate
