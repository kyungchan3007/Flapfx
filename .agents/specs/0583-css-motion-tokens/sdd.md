# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `packages/ui/src/tokens.css` 에 토큰 둘: `--duration-quick: 0.2s` · `--ease-rise: cubic-bezier(0.2, 0.7, 0.2, 1)`
  - Tailwind 는 쓰이지 않는 `@theme` 변수를 빌드에서 뺌 → 기능 CSS 는 따로 처리되므로 변수가 빠질 수 있음 · `@theme static` 이나 `:root` 등으로 늘 정의되게 하고 빌드 CSS 로 확인 (기존 `--ease-out-soft` 도 같은 확인)
- 기능 폴더 · 앱 공통 CSS 의 `0.2s` · `.2s` · `200ms` 전환 시간 → `var(--duration-quick)` · 떠오름 곡선 → `var(--ease-rise)` · `cubic-bezier(0.22, 1, 0.36, 1)` → `var(--ease-out-soft)`
- 시즌 화면 폴더(`home/blackfriday` · `home/dec-sea`)는 손대지 않음
- TS 의 곡선 숫자 배열(motion 라이브러리에 넘기는 값)은 CSS 가 아니라 범위 밖
- 묶음 2 교훈: 반복 값은 검사식과 같은 부분 일치로 셈 · 계획 파일 목록은 그 결과 그대로 (최신 develop 기준 8파일)
- 건드린 줄 중 300자 넘는 줄은 같은 뜻으로 나눔

## 파일 계획
- packages/ui/src/tokens.css
- apps/web/src/app/globals.css
- apps/web/src/features/back-to-top/back-to-top.css
- apps/web/src/features/flights/window/window-months.css
- apps/web/src/features/flights/calendar/airfare-calendar.css
- apps/web/src/features/home/timing/fare-rank.css
- apps/admin/src/shared/ui/admin.css
- apps/admin/src/features/how/how.css
- apps/web/src/checks/css-motion-tokens.test.ts
- .changeset/0583-css-motion-tokens.md
- .agents/specs/0583-css-motion-tokens/prd.md
- .agents/specs/0583-css-motion-tokens/sdd.md

## 계획 밖 변경 이유
<!-- 경고가 뜬 파일과 이유: - path/to/file — 이유 -->

## 위험
- 토큰 변수가 빌드 CSS 에 없으면 전환 시간이 0 이 되어 움직임이 사라짐 → 빌드 CSS 에서 변수 정의 확인
- 움직임 줄이기 규칙(`transition-duration: 0.01ms !important`)은 그대로 이김

## 검증 계획
- 작업 종류: 보이는 값 · 문구 (화면 · 움직임 그대로 · 값이 이름으로만) → 새 화면 테스트 없음 · 기존 스토리북 · e2e 그대로 통과
- 테스트 위치: 단위
  - `apps/web/src/checks/css-motion-tokens.test.ts`: 시즌 폴더 밖 앱 CSS 에 `0.2s` · `.2s` · 떠오름 곡선 · `cubic-bezier(0.22, 1, 0.36, 1)` 직접 값 없음 · `tokens.css` 에 두 토큰 있음 (주석 제외)
- 따로 만든 Playwright 스크립트 금지
- 커밋 경고 판단: (builder 가 커밋 경고를 보고 채움 · 경고 없으면 지움)

## 허점
-
