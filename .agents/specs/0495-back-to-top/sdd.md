# SDD — 어떻게

> 요구사항: [prd.md](prd.md) · 시안: 메인 폴더 `.tmp/mockup-top-v1.png` · 낱장 `.tmp/top-mock/s-390-home-top.png` · `s-390-home-mk.png` · `s-390-cur-mk.png` · `s-320-cur-mk.png` · `s-320-cur-end.png` · `s-1440-home-mk.png` · `s-1440-cur-end.png` · 참고 코드 `.tmp/top-mock/mock.js`

## 접근
- 공통 레이아웃(`app/layout.tsx`)에 한 번 · 아래 띠(FixedTicker) 옆
- 보임 판정(순수 함수): 스크롤 위치 · 화면 높이 · 열린 창 있음 → 보임 여부 (0.5배 기준)
- 훅: 스크롤 · 크기 바뀜을 requestAnimationFrame 으로 묶어 읽음 · 열린 창은 DOM 으로 봄(aria-modal="true" 인 대화창 · aria-expanded="true" 인 메뉴 버튼 · MutationObserver) → 공통 부품(@hav/ui)은 바꾸지 않음
- 누름: 움직임 줄이기면 scrollTo(0) 바로 · 아니면 부드럽게 · 이동 뒤 #main(없으면 첫 h1)에 초점(preventScroll)
- 숨김: 보이지 않을 때 투명 + 누를 수 없음 + 초점 순서에서 빠짐(inert 또는 tabIndex -1 · aria-hidden) · 떠 있는(fixed) 버튼이라 다른 요소 자리 변화 없음
- 위치: 띠가 있는 페이지는 bottom = 띠 높이(--rt-h) + 16px + 안전 영역 · 홈은 16px + 안전 영역 · 띠 여부는 useFixedTicker 와 같은 기준(경로가 "/" 인가)
- 스타일은 기능 폴더 css · 색은 토큰만 · tsx 로직 없음

## 대안 · 트레이드오프
- 위로 스크롤할 때만 보이기: 사용자가 "늘 보임"으로 정함
- 각 페이지에 따로 넣기: 빠지는 페이지가 생김 → 레이아웃 한 번
- 메뉴 · 패널 열림을 공통 부품 상태로 받기: @hav/ui 계약이 바뀜 → DOM 으로 읽음

## 파일 계획
- lead: `.agents/specs/0495-back-to-top/**`
- test (테스트 먼저)
  - `apps/web/src/features/back-to-top/back-to-top-view.test.ts` (새로)
  - `apps/web/e2e/back-to-top.spec.ts` (새로) · `.agents/e2e-map.json` 줄
  - `apps/web/src/checks/role-boundary.test.ts` (앱 공통 src/shared 허용 목록에 더했던 back-to-top/ 줄 되돌림 · 결과적으로 변경 없음)
- builder (구현)
  - `apps/web/src/features/back-to-top/back-to-top-view.ts` (새로 · 보임 판정 · 아래 여백 계산)
  - `apps/web/src/features/back-to-top/use-back-to-top.ts` (새로)
  - `apps/web/src/features/back-to-top/back-to-top.tsx` (새로)
  - `apps/web/src/features/back-to-top/back-to-top.css` (새로)
  - `apps/web/src/app/layout.tsx`
  - `.changeset/back-to-top.md` (`@hav/web` patch)

## 계획 밖 변경 이유

## 위험
- 띠 위 위치: 띠 높이가 폭마다 다름(44 · 52px) → 띠와 같은 변수(--rt-h)를 씀
- 휴대폰 자판 · 안전 영역: env(safe-area-inset-bottom · right) 더함
- 스크롤 이벤트가 잦음: rAF 로 묶고 passive
- 메뉴 열림 판정이 DOM 표시에 기대므로, 메뉴 · 패널의 표시가 바뀌면 깨짐 → e2e 로 막음
- 홈 hero 안 흐르는 띠는 고정이 아님 → 홈은 바닥 16px

## 검증 계획
- 작업 종류: ③ 동작이 새로 생김 → 요구마다 기능 테스트
- 단위: 보임 판정(0.5배 경계 · 열린 창) · 아래 여백(띠 있음 · 없음)
- e2e(휴대폰 + 넓은 화면): 맨 위 숨김 · 내리면 보임 · 누르면 맨 위 · 초점 · 움직임 줄이기 · 띠 위 16px · 홈 바닥 16px · 시트 · 메뉴 열면 숨김 · 위치 변화 없음 · 이름 · 숨김 때 초점 순서 빠짐
- 로컬 e2e 는 새로 쓴 spec 만 · 미리보기 320 ~ 1600 (test)

## 계획과 달라진 점
- 위치를 `apps/web/src/shared/back-to-top/` → `apps/web/src/features/back-to-top/` 로 옮김: 공통(shared) 화면 부품은 하네스 검사(`.agents/scripts/harness.test.mjs` · 보호 파일)가 개수 13개와 부품마다 스토리를 요구함 · 개수를 바꾸려면 사람 승인이 필요해, 레이아웃이 한 번 쓰는 기능 부품으로 둠 (첫 PR gate 에서 발견)
