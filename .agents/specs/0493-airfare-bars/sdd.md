# SDD — 어떻게

> 요구사항: [prd.md](prd.md) · 시안: 메인 폴더 `.tmp/mockup-0493-airfare-v2.png`(② 넓은 화면 · ④ 휴대폰 · ⑤⑥ 모션) · `.tmp/mockup-0493-airfare-v3.png`(요금 판 머리: 넓은 화면 ② · 휴대폰 ④)

## 접근
- 계산(웹 · 순수 함수)
  - `year-bars-view.ts`: 막대마다 지수 값 글(소수 한 자리) · 이번 달 여부(now) · 그래프 이름 글(달마다 값 + 이번 달) · 가로 막대 폭(20 + 80 × 위치 %)
  - 이번 달은 빌드 날짜의 한국 시간 달 · 날짜는 바깥에서 받음(테스트에서 고정)
  - 새 `fare-rank-view.ts`: 달력 → 이번 달 출발 · 오늘 이후 · 도시마다 최저가 · 싼 순서 6곳 · 막대 폭(가격 / 6곳 최고가) · 가격 글("26.8만 원") · 기준 날짜 글(MM.DD) · 도시 수 · 자료 없으면 null
  - 최저가 고르는 규칙은 `dec-sea/sea-view.ts` 의 seaFare 와 같게(가격 → 출발일 순 · 오늘 이후)
- 공통 부품(@hav/ui `MonthBars`)
  - `MonthBar` 에 선택 항목 추가: `value`(값 글) · `now`(이번 달) · 기존 쓰는 쪽이 넘기지 않아도 그대로 동작(뒤로 호환 · 등급 minor)
  - 넓은 화면 svg: 막대 위 값 글 · 이번 달 막대 진한 파랑 · "이번 달" 말풍선(`data-testid=year-now` · year-tag 와 다른 이름) · 말풍선 셋을 차례로 놓으며 앞 말풍선 · 값 글과 겹치면 위로
  - 휴대폰 가로 막대: 같은 부품 안 `ol[data-testid=year-hbars]` · `li` 는 display:contents · ol 은 grid(달 · 막대 · 꼬리표 · 값) → 줄 높이 · 막대 칸 폭이 모두 같음
  - 두 모양을 모두 그리고 컨테이너 쿼리(560)로 하나만 보임 · 폭을 재서 고르지 않음(휴대폰 첫 화면이 바뀌기 때문) · 지금의 폭 재기(useElementWidth)는 넓은 화면 svg 의 좌표 계산에만 남김
  - 계산(말풍선 자리 · 가로 막대 폭)은 `lib/chart/month-bars-layout.ts` 로 · tsx 에는 로직 없음
- 요금 판(웹)
  - `fare-rank.tsx`(그리기만) · `fare-rank.css`(3px 선 · 칩 점 깜빡임 · 줄 떠오름 · 막대 자람 · 좁은 판 줄바꿈 · 움직임 줄이기)
  - 가격 카운트업은 @hav/ui `useCountUp` 재사용 · 새 훅이 필요하면 `features/home/timing/` 안에 둠
  - 목록은 `ol` · 1위 "최저" 표시 · 링크 "도시 N곳 요금 모두 보기 ›" → /flights(prefetch 끔 · 기존 year-link 와 같은 이유)
- 연결: `home.tsx` 가 이미 받는 calendar 를 `YearBars` 로 넘김 · `YearBars` 가 범례 "이번 달(N월)" 과 요금 판을 그림
- 색은 토큰만(pin-cheap · pin-expensive · sun · fg-2 등) · 값으로 쓰는 색 없음

## 대안 · 트레이드오프
- 폭을 재서 한 모양만 그리기: 서버 그림(넓은 화면 가정)과 달라 휴대폰 첫 화면이 바뀜 → 고르지 않음
- 가로 막대를 따로 부품으로: 같은 자료 · 같은 말풍선 글을 두 번 넘김 → MonthBars 안에 둠
- 요금 판을 @hav/ui 로: 쓰는 곳이 홈 하나 · 자료 형태가 웹 전용 → 웹 기능 폴더에 둠

## 파일 계획
- lead: `.agents/specs/0493-airfare-bars/**`
- test (테스트 먼저)
  - `apps/web/src/features/home/timing/year-bars-view.test.ts` (새로)
  - `apps/web/src/features/home/timing/fare-rank-view.test.ts` (새로)
  - `packages/ui/src/lib/chart/month-bars-layout.test.ts` (새로)
  - `apps/web/e2e/airfare-bars.spec.ts` (새로) · `.agents/e2e-map.json` 한 줄
  - 휴대폰은 가로 막대를 보게 고침: `apps/web/e2e/home-bars.spec.ts` · `home-redesign.spec.ts` · `home.spec.ts` · `flights-window.spec.ts` · `word-cheap.spec.ts` · `home-design.spec.ts` · `axis-clear.spec.ts`
  - 깨지면 함께: `apps/web/src/checks/home-redesign.test.ts` · `apps/web/src/features/home/destinations/new-home.test.ts` · `packages/ui/src/role-boundary.test.ts`
- builder (구현)
  - `packages/ui/src/components/data/month-bars.tsx`
  - `packages/ui/src/components/data/month-bars.css` (새로)
  - `packages/ui/src/lib/chart/month-bars-layout.ts` (새로)
  - `storybook/ui/stories/data/month-bars.stories.tsx` (이번 달 · 값 글 이야기 추가)
  - `apps/web/src/features/home/timing/year-bars.tsx` · `year-bars-view.ts`
  - `apps/web/src/features/home/timing/fare-rank.tsx` · `fare-rank-view.ts` · `fare-rank.css` (새로)
  - `apps/web/src/features/home/home.tsx`
  - `.changeset/airfare-bars.md` (`@hav/web` minor · `@hav/ui` minor 제안 · 등급은 사용자 확인)

## 계획 밖 변경 이유
- `apps/web/src/features/home/timing/use-fare-motion.ts` (새로 · builder): 요금 판 모션(줄 떠오름 · 카운트업 시작)을 tsx 밖 훅으로 · tsx 에 로직을 두지 않는 규칙

## 위험
- 휴대폰 e2e 가 svg 막대를 보던 테스트 7개: 휴대폰 프로젝트(Pixel 7 · 412)는 가로 막대 기준으로 고침 · 넓은 화면은 그대로
- 이웃 달 말풍선 셋이 겹침(예: 11월 가장 저렴 · 12월 이번 달): 차례로 놓고 겹치면 위로 쌓음 · 위쪽 여백이 모자라면 svg 위 여백을 늘림(높이는 고정값이라 움직임으로 바뀌지 않음)
- 숨긴 svg 의 폭이 0 으로 재짐: 숨긴 쪽이 휴대폰이면 보이지 않으니 상관없음 · 폭 재기는 바깥 상자 기준
- 이번 달 지수가 아직 없는 달(월 초): 이번 달 표시를 모두 생략 · 단위 테스트로 막음
- 요금 판의 카운트업이 높이를 바꾸지 않게 가격 칸은 고정폭 숫자 · 최종 글 폭으로 자리 잡음

## 검증 계획
- 작업 종류: ③ 숫자 · 동작이 바뀜 → 요구마다 기능 테스트
- 단위: 값 글 · 이번 달(한국 시간 · 지수 없음) · 그래프 이름 · 가로 막대 폭 · 요금 순위(정렬 · 오늘 이전 제외 · 도시마다 최저 · 6곳 · 자료 없음 · 이번 달 없음) · 말풍선 겹침
- e2e(airfare-bars.spec · 넓은 화면 + 휴대폰): 값 글 12개 · 이번 달 막대 · year-now · 말풍선 겹침 없음 · 가로 막대 12줄 같은 높이 · 꼬리표 셋 · 요금 판 6줄 오름차순 · 링크 · 움직임 줄이기 최종 모양 · 높이 바뀜 없음 · 자바스크립트 끄고 휴대폰 가로 막대
- 로컬 e2e 는 새로 쓰거나 고친 spec 만 · 전체 e2e 는 main 반영 PR
- 미리보기 320 ~ 1600 전 폭 겹침 · 넘침 · 넓은 글꼴 넘침 · 대비 4.5:1 (test)

## 계획과 달라진 점
