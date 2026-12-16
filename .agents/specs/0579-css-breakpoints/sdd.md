# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 화면 폭 기준
  - `packages/ui/src/tokens.css` `@theme` 에 `--breakpoint-tablet: 56.25rem` 추가 (휴대폰은 Tailwind 기본 `--breakpoint-sm: 40rem` 그대로)
  - 기능 폴더 CSS 는 tsx 가 따로 불러와 Tailwind 가 파일마다 따로 처리함 → 파일 맨 위 `@reference` 로 Tailwind · 토큰을 불러온 뒤 이름 붙은 조건을 씀
    - `max-width: 639/639.98/640px` → `max-sm` (`width < 40rem`) · `min-width: 640px` · `40rem` → `sm` (`width >= 40rem`)
    - `max-width: 899/900px` → `max-tablet` · `min-width: 900/901px` → `tablet`
    - `min-width: 900px and max-width: 1199px` 는 `tablet` 쪽만 이름으로, 1199 는 hero 만의 값이라 그대로
  - 문법은 builder 가 빌드로 확인해 하나로: `@variant max-sm { … }` 또는 `@media (width < theme(--breakpoint-sm))` · 빌드한 CSS 에 `40rem` · `56.25rem` 이 나오고 `@reference` 때문에 Tailwind 기본 CSS 가 중복으로 붙지 않는지(번들 크기) 확인
  - tsx 임의 경계 `min-[640px]:` → `sm:`
- 움직임 줄이기
  - 새 `packages/ui/src/lib/motion/reduced-motion.ts`: `REDUCED_MOTION_QUERY` 상수 · `prefersReducedMotion()` (window 없으면 false)
  - TS 에서 직접 `matchMedia("(prefers-reduced-motion: reduce)")` 를 부르던 곳은 이 함수로 · `useStill` 은 이 상수로
  - tsx 임의 조건 `[@media(prefers-reduced-motion:no-preference)]:` → Tailwind 기본 `motion-safe:` (같은 질의)
  - CSS 파일의 `@media (prefers-reduced-motion: reduce)` 묶음은 표준 질의라 그대로 둠
- 건드린 줄 중 300자 넘는 줄(항공권 달력 CSS 한 줄 규칙들)은 같은 뜻으로 나눔

## 파일 계획
- packages/ui/src/tokens.css
- packages/ui/src/lib/motion/reduced-motion.ts
- packages/ui/src/lib/motion/reduced-motion.test.ts
- packages/ui/src/hooks/motion/use-still.ts
- packages/ui/src/hooks/motion/use-rolling-number.ts
- apps/web/src/features/home/dec-sea/sea.css
- apps/web/src/features/home/carousel/carousel.css
- apps/web/src/features/home/timing/fare-rank.css
- apps/web/src/features/home/common/home-title-line.css
- apps/web/src/features/home/hero/hero.css
- apps/web/src/features/home/blackfriday/bf-hero.css
- apps/web/src/features/currencies/fx-drivers/fx-drivers.css
- apps/web/src/features/flights/calendar/airfare-calendar.css
- apps/web/src/features/flights/window/window-months.css
- apps/web/src/features/back-to-top/back-to-top.css
- apps/web/src/features/budget/budget.css
- apps/web/src/shared/ticker/ticker.css
- apps/web/src/features/import-calc/calculator/calc-result.tsx
- apps/web/src/features/prices/bands/use-price-bands.ts
- apps/web/src/features/currencies/detail/header/use-flag-fly.ts
- apps/web/src/features/flights/calendar/use-airfare-calendar.ts
- apps/web/src/features/flights/calendar/airfare-motion.ts
- apps/web/src/features/flights/window/use-window-months.ts
- apps/web/src/features/intro/state/use-intro.ts
- apps/web/src/shared/trip/use-pick-trip.ts
- apps/web/src/features/back-to-top/use-back-to-top.ts
- apps/web/src/features/currencies/chips/more-box/chip-more-box.tsx
- apps/web/src/features/currencies/switch/switch-fade.tsx
- apps/admin/src/features/how/how.css
- apps/admin/src/shared/ui/events/admin-events.ts
- apps/web/src/checks/css-breakpoints.test.ts
- apps/web/src/checks/intro-structure.test.ts
- apps/web/src/checks/home-pill.test.ts
- apps/web/src/checks/currency-switch.test.ts
- apps/web/src/checks/flights-window.test.ts
- apps/web/src/checks/prices-route.test.ts
- packages/ui/src/components/data/flap-board.test.ts
- packages/ui/src/lib/motion/rolling-number.test.ts
- .changeset/0579-css-breakpoints.md
- .agents/specs/0579-css-breakpoints/prd.md
- .agents/specs/0579-css-breakpoints/sdd.md
- .agents/specs/0579-css-breakpoints/trace.md

## 계획 밖 변경 이유
<!-- 경고가 뜬 파일과 이유: - path/to/file — 이유 -->

## 위험
- `@reference` 를 잘못 쓰면 기능 CSS 마다 Tailwind 기본 CSS 가 복제돼 번들이 커짐 → 빌드 결과 CSS 크기를 바꾸기 전과 비교
- 정확히 640 · 900px 폭에서 항공권 달력 · 어드민 방문 표 모양이 1px 경계만큼 바뀜 (prd "애매한 곳")
- hero · 블랙프라이데이 hero 의 경계가 바뀌면 높이가 움직일 수 있음 → 기존 스토리북 폭별 스토리 · resp-audit 로 확인
- 소스 글자를 검사하는 테스트 6곳이 `prefers-reduced-motion` 글자를 찾음 → 새 함수 이름(`prefersReducedMotion` · `motion-safe`)도 받게 고침

## 검증 계획
- 작업 종류: 크기 · 간격 · 위치 (화면 모양 그대로 · 경계 값만 이름으로) → 새 화면 테스트 없음 · 기존 스토리북 · e2e 가 그대로 통과
- 테스트 위치: 단위
  - `apps/web/src/checks/css-breakpoints.test.ts`: 앱 · 패키지 CSS 의 `@media` 에 639 · 639.98 · 640 · 899 · 900 · 901px 숫자 경계 없음 · tsx 에 `min-[640px]:` · `[@media(prefers-reduced-motion` 없음 · `reduced-motion.ts` 밖 TS 에 `prefers-reduced-motion` 질의 문자열 없음 (주석 제외)
  - `packages/ui/src/lib/motion/reduced-motion.test.ts`: window 없을 때 false · matchMedia 결과를 그대로 돌려줌
  - 기존 소스 검사 테스트 6곳: 새 이름도 받게 정규식만 넓힘
- 따로 만든 Playwright 스크립트 금지
- 커밋 경고 판단: 없음 (구현 커밋에 반복 className 경고가 나오지 않음)

## 허점
- 문법 확인(빌드): `@reference "tailwindcss"` + `@reference "@hav/ui/tokens.css"` 뒤 `@variant max-sm · sm · max-tablet · tablet` 로 확정 · 빌드 CSS 에 `40rem` · `56.25rem` 으로 나오고 `@layer theme` 는 한 번 (Tailwind 기본 CSS 복제 없음)
- 번들 크기(바꾸기 전 → 후, web 빌드 CSS 12개 합): 350,683 → 351,668 바이트 (+985 · 0.3%)
- 남은 숫자 경계: `sea-board.css` 의 `@container sb (min-width: 900px)` 는 화면 폭이 아니라 상자 폭 질의라 그대로 · TS 의 `matchMedia("(max-width: 639.98px)")`(use-chip-sheet.ts · airfare-motion.ts)는 실행 중 질의라 CSS 이름을 쓸 수 없어 그대로(검사 대상 아님)
- 정확히 640 · 900px 폭에서 항공권 달력 · 어드민 방문 표의 모양이 1px 경계만큼 바뀜(prd 가정)
