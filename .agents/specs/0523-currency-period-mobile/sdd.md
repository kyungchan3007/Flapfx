# SDD: 어떻게

> 요구사항: [prd.md](prd.md) · 앞 작업: [0517 sdd](../0517-currency-chart-mobile/sdd.md) · 같은 방식: [0522 sdd](../0522-flights-list-mobile/sdd.md)

## 접근
- `period-chart.tsx` 의 폭 나누기 클래스 두 곳만 바꾼다. 새 계산 · 새 컴포넌트 · 모양 변경 없음.
  - 넓은 화면 그래프 칸 `max-[360px]:hidden` → `max-sm:hidden`
  - 휴대폰 모양 `hidden max-[360px]:block` → `hidden max-sm:block`
  - Tailwind 4 `max-sm` = width < 640 → 639 휴대폰 모양 · 640 그래프.
  - 기간 알약의 기존 `max-sm:` 클래스는 그대로.
- 주석 "360 미만" → "640 미만(휴대폰)": period-chart.tsx · period-mobile.tsx · period-mobile-view.ts · period-mobile-view.test.ts(test 담당).
- 운영 화면 디자인이 바뀌므로 변경 기록 하나(`.changeset/*.md` · `"@hav/web": patch`).
- PR 은 화면만 바뀌므로 `design` 라벨 · 이슈 #699 후속.

## 파일 계획
- builder
  - apps/web/src/features/currencies/period-chart/period-chart.tsx (클래스 두 곳 · 주석)
  - apps/web/src/features/currencies/period-chart/period-mobile.tsx (머리 주석만)
  - apps/web/src/features/currencies/period-chart/period-mobile-view.ts (머리 주석만)
  - .changeset/*.md (새 파일 하나)
- test
  - apps/web/src/features/currencies/period-chart/period-mobile-view.test.ts (머리 주석만)
  - storybook/web/stories/currencies/detail.stories.tsx (기준 스토리 고침 · 639 · 640 · 390 · 440 · 600 · 세 탭 · 엔 · 높이)
- lead
  - .agents/specs/0523-currency-period-mobile/**

## 계획 밖 변경 이유
- storybook/web/stories/shell/back-to-top.stories.tsx (test): 휴대폰 412 에서 흐름 칸이 휴대폰 모양으로 바뀌어 페이지 길이가 달라짐 → 고정 scrollY 1350 에서 바닥 환율 띠 아래가 흰 바탕이 되어 띠 금액 글자 대비(1.42) axe 실패. 0523 결함이 아니라 원래 있던 약점이 드러난 것이라, 스토리는 띠 아래 내용이 정해진 자리로 내리게 고침 · 띠 대비 자체는 고치지 않음(사용자 결정) (PR #712 1차 CI 실패)

## 위험
- 스토리북 기본 폭 390 · `pixel` 412 라서 지금 넓은 화면 그래프를 보던 휴대폰 · 기본 폭 스토리가 이제 휴대폰 모양을 본다 (0522 와 같은 일). test 가 확인 · 고친다.
  - detail.stories: `Flow`(기본 390 · 그래프 검사) · `FlowPhone`(412) · `Period` · `FlowGraph360` · `FlowGraph390` · `FlowNarrow*` 이름 · 폭 · `FlowNarrowHeight`
  - 그래프 자체를 보는 스토리는 640 이상 폭으로 옮기고, 휴대폰 폭 스토리는 휴대폰 모양 기준으로 바꾼다 (검사를 지우지 않음).
  - `Range` · `Answer` 처럼 기간 그래프와 무관한 휴대폰 스토리는 영향 없음.
- e2e 휴대폰 프로젝트(Pixel 7 · 412): currency-switch.spec · motion-light.spec 이 /currencies/USD 를 연다 · `period-chart` 안쪽(선 · 말풍선)을 휴대폰에서 찾으면 깨짐 → CI 고른 spec 결과로 확인 · 깨지면 test 가 그 spec 에서 고침.
- 숨긴 넓은 화면 그래프가 휴대폰에서도 렌더 · 측정을 계속함 → 화면 영향 없음 (0517 과 같음).
- 넓은 휴대폰 폭에서 선 칸 높이 150px 고정이라 가로로 길어짐: 모양 판단은 사용자 미리보기 (팀 안 왕복 없음).
- 버전 등급: @hav/ui · @hav/api 안 바뀜 → 등급 확인 없음. D1 읽기 · 쓰기 변화 없음.

## 검증 계획
- builder: 타입 검사 · 바꾼 파일 lint(git 훅) · 푸시
- test: 바꾼 스토리 · 단위 파일만 로컬 · 새로 쓰거나 고친 e2e spec 이 있을 때만 그 spec 로컬
- lead: PR 연 직후 review 요청 · PR 최신 커밋 gate · 미리보기 /currencies/USD · /currencies/JPY 390 · 440 · 639 · 640 · 1280 주소를 사용자에게

## 허점
- 0517 도 0516 처럼 "좁은 화면"을 360 미만으로 잡아 휴대폰 대부분이 빠졌다. 0522 · 0523 으로 같은 기준을 두 번 고침 → 휴대폰 전용 모양을 새로 만들 때 기준은 `max-sm`(640) 을 기본으로 prd 에 적는다.
