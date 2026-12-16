# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 공통 자리: `apps/web/src/shared/tap/` (운영 앱만 씀 · 어드민 제외 결정 · 기능 폴더끼리 가져오기 금지라 shared 묶음 폴더)
  - `tap-guard.ts` 순수 함수: `guard(run, mode: "ignore" | "latest")` · 진행 중 표시 · "마지막 것만"은 차례 번호로 앞선 흐름이 다음 단계(저장 · 이동)로 넘어가지 않게 끊음 · `coalesce(write, ms)` 저장 모으기 + `flush()`
  - `use-tap-guard.ts` 훅: 위 함수를 컴포넌트 수명에 묶고 `busy` 를 돌려줌 (aria-busy 용) · 화면을 떠날 때(pagehide · 언마운트) 모은 저장을 flush
- 통화 고르기 `features/currencies/browse/use-currency-pick.ts`: pick 을 "마지막 것만" 으로 감쌈
  - 대기(스크롤 · 120ms) 뒤 차례가 바뀌었으면 저장 · 이동하지 않음 → 저장 · 이동은 마지막 통화로 한 번
  - 국기 출발 자리는 마지막 누름 것으로 (setFlyOrigin 을 차례 확인 뒤로 옮기지 않고, 누를 때마다 덮어써 마지막 값이 남음)
  - 진행 중에 지금 통화를 누르면(마지막 입력 = 지금 통화) 앞선 흐름을 끊고 저장 · 이동 없음 · 그래서 같은 통화 확인은 차례 번호를 올린 뒤에
  - 저장 · 이동 직전에 늘 짧은 모으기 창(120ms 상수 하나) · 그 뒤 차례 확인 → 실제 연타(클릭 사이 ~100ms)도 마지막 통화만 저장 · 이동 (리뷰 꼭 고침 · 스크롤이 없으면 await 가 바로 풀려 매번 실행되던 것)
  - 모션 줄이기면 스크롤 애니메이션 · 스크롤 뒤 대기 없음 그대로 · 모으기 창은 움직임이 아니라 입력 모으기라 둠
  - busy 를 칩 줄 · 목록(currency-table) 에 aria-busy 로 (disabled 쓰지 않음)
- 같은 값 다시 누름 무시
  - 기간 칩 `features/currencies/period-chart/use-period-chart.ts`: 같은 id 면 아무것도 하지 않음
  - 노선 탭 `features/prices/route/use-route-tabs.ts`: 같은 탭이면 writeTab · 상태 변경 없음 (✕ 로 뺀 상태 유지 · 지금 동작 그대로)
  - 캐러셀 점은 이미 같은 슬라이드 무시(use-hero-carousel pick) · 이전/다음 · 밀기는 늘 다른 슬라이드라 그대로
- (리뷰 반영) 저장 · 이동 직전에 늘 120ms(`PICK_WAIT`) 모음 · 모션 줄이기도 둠(올라감 움직임은 없음) · 통화 목록 nav 에도 aria-busy (파일 계획에 `currency-table.tsx` 더함)
- 노선 탭 저장도 모음(PRD "연타 중 저장 쓰기 한 번" 에 노선 탭 포함)
- 고르기 흐름은 모듈에 하나(`sharedGuard`) — 칩 · 표 · 더보기가 서로의 앞선 누름도 끊음 · 지금 통화를 다시 누르면 진행 중인 것을 끊음
- 저장 모으기: 즐겨찾기 `features/currencies/browse/use-favorites.ts` 의 쓰기를 coalesce (상태는 바로 바뀌고 저장만 모음)
  - 최근 통화 칩은 통화 고르기가 한 번만 저장해 따로 바꾸지 않음

## 파일 계획
- builder
  - apps/web/src/shared/tap/tap-guard.ts (새)
  - apps/web/src/shared/tap/use-tap-guard.ts (새)
  - apps/web/src/features/currencies/browse/use-currency-pick.ts
  - apps/web/src/features/currencies/chips/currency-chips.tsx (aria-busy)
  - apps/web/src/features/currencies/browse/currency-table.tsx (aria-busy)
  - apps/web/src/features/currencies/period-chart/use-period-chart.ts
  - apps/web/src/features/prices/route/use-route-tabs.ts
  - apps/web/src/features/currencies/browse/use-favorites.ts
  - .changeset/*.md (`"@hav/web": patch` · 연타 때 동작 고침)
- test
  - apps/web/src/shared/tap/tap-guard.test.ts (새 · 다섯 번 → 실행 한 번 · 마지막/첫 값 · coalesce · flush)
  - apps/web/src/features/currencies/browse/use-currency-pick 단위 (연타 → 저장 한 번 · 이동 한 번 · 마지막 통화)
  - storybook: 기간 칩 같은 값 다시 누름 · 통화 칩 aria-busy · 높이 그대로
  - apps/web/src/checks/role-boundary.test.ts (shared 목록에 tap 추가)
- .agents/specs/0589-tap-guard/**

## 위험
- "마지막 것만"으로 앞선 흐름을 끊으면 첫 누름의 스크롤이 도중에 멈춘 채 남을 수 있음 → 스크롤은 끊지 않고(같은 목표 자리) 저장 · 이동만 차례 확인
- 저장을 모으면 바로 떠날 때 마지막 값이 빠질 수 있음 → pagehide · 언마운트에서 flush
- 기간 칩 같은 값 무시가 그래프 움직임 다시 시작을 실제로 막는지는 스토리로 확인

## 검증 계획
- 작업 종류: ③ 동작 → 요구마다 기능 테스트
- 단위(소스 옆) · 스토리북 · e2e 새로 쓰지 않음 · 따로 Playwright 스크립트 금지
- test: 테스트 먼저(FAIL) → builder 구현 → CI gate

## 커밋 경고 판단
- 기록 없음

## 허점
- 테스트가 같은 틱에 호출을 몰아넣기만 해 실제 연타(클릭 사이 간격 · 스크롤 없음)를 놓침 → 가짜 타이머로 간격 둔 연타 테스트 더함 (리뷰가 잡음)
- 파일 계획에 목록(currency-table.tsx)이 빠져 aria-busy 가 칩 줄에만 달림
