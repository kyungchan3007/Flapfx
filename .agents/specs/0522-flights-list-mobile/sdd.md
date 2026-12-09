# SDD: 어떻게

> 요구사항: [prd.md](prd.md) · 앞 작업: [0516 sdd](../0516-flights-mobile-list/sdd.md)

## 접근
- `flights-page.tsx` 의 폭 나누기 클래스 세 곳만 바꾼다. 새 계산 · 새 컴포넌트 없음.
  - 그래프 감싸기 `max-[360px]:hidden` → `max-sm:hidden`
  - 지표 목록 감싸기 `hidden max-[360px]:block` → `hidden max-sm:block`
  - 오른쪽 칸(작년 대비 · 가장 저렴한 달) `max-[360px]:hidden` → `max-sm:hidden`
  - Tailwind 4 의 `max-sm` 은 width < 640 이라 639 는 목록 · 640 은 그래프.
- 그대로 두는 것: `max-[360px]:px-4`(여백) · `max-[360px]:text-[1.25rem]`(제목 크기) · `sm:px-8 sm:py-8` 등 넓은 화면 클래스.
- 주석 문구 "360 미만"을 "640 미만(모바일)"으로: flights-page.tsx 의 폭 나누기 주석 · metric-list.tsx · metric-list-view.ts 머리 주석.
- 운영 화면 디자인이 바뀌므로 변경 기록 하나(`.changeset/*.md` · `"@hav/web": patch` · 방문자용 한 줄).
- 작업 종류(테스트): 작업서가 붙인 조건(639 목록 · 640 그래프 · 아래 요소 안 움직임 · 넓은 휴대폰 폭 넘침 없음)마다 스토리 검사. 새 e2e spec 없음.
- PR 은 화면만 바뀌므로 `design` 라벨.

## 파일 계획
- builder
  - apps/web/src/features/flights/flights-page.tsx (클래스 세 곳 · 주석)
  - apps/web/src/features/flights/graph/metric-list.tsx (머리 주석만)
  - apps/web/src/features/flights/graph/metric-list-view.ts (머리 주석만)
  - .changeset/*.md (새 파일 하나)
- test
  - storybook/web/stories/flights/flights.stories.tsx (기준 스토리 고침 · 639 · 640 · 390 · 440 · 600)
  - storybook/web/stories/flights/window.stories.tsx (기본 390 폭에서 오른쪽 칸 숫자를 보는 스토리가 깨지면)
  - apps/web/src/features/flights/graph/metric-list-view.test.ts (머리 주석만 · 선택)
- lead
  - .agents/specs/0522-flights-list-mobile/**

## 계획 밖 변경 이유

## 위험
- 스토리북 기본 폭이 390(`preview.tsx`), `pixel` 이 412 라서, 지금 그래프를 보던 휴대폰 · 기본 폭 스토리가 이제 목록을 본다. test 가 아래를 확인 · 고친다.
  - flights.stories: `Graph`(기본 390 · 그래프 검사) · `GraphPhone`(412) · `TicketPhone`(412 · 그래프 → 범례 → 카드 순서) · `NamesPhone` · `Graph360` · `Graph390` · `List*` 의 이름 · 폭 · `ListHeight`(270 · 320 · 359 에서 높이 같음 → 넓은 휴대폰 폭까지)
    - 그래프 자체를 보는 스토리는 640 이상 폭으로 옮기고, 휴대폰 폭 스토리는 목록 기준으로 바꾼다 (검사를 지우지 않음).
  - window.stories: `TicketStill` · `TicketSlides` 가 기본 390 에서 `yoy-cards` 안 숫자를 센다 · 숨겨진 칸의 숫자 움직임이 끝나는지 확인 · 깨지면 폭을 1280 으로 옮김.
- e2e 휴대폰 프로젝트는 Pixel 7(412) · `travel-graph` · `yoy-cards` 를 직접 찾는 spec 은 없음(home.spec 은 주석뿐). resp-audit 의 /flights 넘침 검사는 휴대폰에서 목록을 보게 됨 → CI 결과로 확인.
- 넓은 휴대폰 폭에서 목록 카드가 늘어나면 작은 선 칸은 고정 폭이라 이름 · 값과 선 사이가 벌어짐: 모양 문제는 사용자 미리보기에서 판단 (팀 안 왕복 없음).
- 접근성: 숨김이 display none(`hidden`)이라 낭독 · 초점 순서에서 빠짐 · 대비 · 이름은 0516 그대로.
- 높이 움직임: JS 로 폭을 재지 않으므로 첫 화면 이후 높이 변화 없음.
- 버전 등급: @hav/ui · @hav/api 안 바뀜 → 등급 확인 없음. D1 읽기 · 쓰기 변화 없음 (정적 화면).

## 검증 계획
- builder: 타입 검사 · 바꾼 파일 lint(git 훅) · 푸시
- test: 바꾼 스토리만 로컬 · 단위는 git 훅 · 새로 쓰거나 고친 e2e spec 없음 → 로컬 e2e 없음
- lead: PR 최신 커밋 gate · 미리보기 /flights 390 · 440 · 639 · 640 · 1280 주소를 사용자에게

## 허점
- 0516 이 "좁은 화면" 기준을 360 으로 잡아 휴대폰 대부분이 빠졌음. 폭 기준을 정할 때 실제 기기 폭 범위(375 ~ 440)를 prd 에 적었어야 함.
