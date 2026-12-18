# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
### 판정 — carousel.ts 순수 함수 (이름 · 값 고정 · test 가 먼저 씀)
- `DRAG_SLOP = 10` · `lockAxis(dx, dy): "x" | "y" | null`
  - 둘 다 10px 미만이면 null · |dx| > |dy| 면 "x" · 아니면 "y"
- `releaseVelocity(samples: { x: number; t: number }[], now: number): number` (px/초 · 오른쪽 +)
  - now 앞 100ms 안의 첫 표본과 마지막 표본으로 계산 · 표본이 2개 미만이거나 시간 차가 0 이면 0 (멈췄다 놓으면 0)
- `settleTarget(x, velocity, width): "next" | "prev" | null`
  - 도착 자리 p = x + velocity × 0.499 (감속 0.998) · 기준 T = min(width / 2, 240)
  - x < 0 이고 p ≤ -T 면 next · x > 0 이고 p ≥ T 면 prev · 그 밖은 null. 되돌리는 쪽으로 튕기면 제자리 · 한 번에 한 장
  - 예(폭 390 · T 195): (-60, -100) null · (-40, -500) next · (-200, 0) next · (-200, 600) null · (40, 500) prev · (0, -900) null
- `swipeDirection` · `SWIPE_MIN` 은 움직임 줄이기일 때만 씀 (그대로)

### 따라오기 — 새 훅 use-hero-swipe.ts
- hero 전체(section .hc)에 onPointerDown · onClickCapture 를 붙임. 제목 줄 · 점 줄에서 시작해도 밀림 · 움직이는 것은 .hc-stack 안의 장뿐
  - data-drag 는 .hc-stack 에 · 폭도 .hc-stack 으로 잼
- 시작: pointerType "touch" · isPrimary 일 때만
  - 빼는 곳: 환율 띠(.rt) 안 · input · select · textarea · [role="listbox"] 안 · 가로로 스크롤되는 요소(overflow-x auto/scroll 이고 내용이 더 넓음) 안
- 이어지는 move · up · cancel 은 window 에 붙였다가 끝나면 뗌. 만지던 요소가 다시 그려져 사라져도 끝을 놓치지 않음. setPointerCapture 는 쓰지 않음
- 방향이 "x" 로 정해지면 원점 = 처음 닿은 점에서 그 방향으로 10px(DRAG_SLOP) 간 점. 10px 만큼 튀지 않으면서, 첫 이동 이벤트 하나가 멀리 가도 10px 을 뺀 거리가 그대로 남음
  - 속도 표본은 처음 닿은 점부터 방향이 정해지기 전 이동까지 모두 넣음 (빠른 손짓은 이동 이벤트가 하나뿐일 수 있음 · 리뷰 지적)
  자리 x = 잡을 때 자리 + (지금 − 원점) · ±폭으로 자름
- 그리기: 장 요소의 style 을 직접 바꿈. 매 프레임 React 상태 변경 없음
  - 지금 장 translateX(x) · 옆 장 하나만(x < 0 이면 다음 장 x + 폭 · x > 0 이면 이전 장 x − 폭) 보이게 · 나머지 장은 숨김
  - 옆 장은 inline opacity 1 · visibility visible 만. inert · aria-hidden 은 React 가 주는 그대로
  - 칸에 data-drag 를 달아 CSS 가 전환을 끄고 가로로 넘친 부분을 자름
- 놓음: settleTarget 이 장을 정하면 그 순간 go() 로 지금 장을 바꾸고, 자리를 새 장 기준으로 옮겨 적음(next 면 x + 폭 · prev 면 x − 폭). 보이는 자리는 같음
  - `animate(x, 0, { type: "spring", visualDuration: 0.35, bounce: 0, velocity, onUpdate, onComplete })` (motion/react · 속도는 px/초). duration 은 쓰지 않음: 속도를 무시함
  - 0 을 지나치면 그 자리에서 0 으로 끝냄(반대쪽 장이 비치지 않게)
- 다시 잡음: 움직이는 중 pointerdown 이면 스프링을 바로 멈추고 그때 자리에서 시작. 밀지 않고 떼거나 세로로 움직이면 0 으로 돌아감
- 취소(pointercancel): 속도 0 으로 지금 장 제자리
- 정리 순서: data-drag 를 둔 채 inline style 을 지움 → 레이아웃을 한 번 읽음 → data-drag 를 뗌. 바로 떼면 옆 장이 0.35초 동안 겹쳐 비침
- 점 · 단추 · 자동 넘김으로 장이 바뀌거나, 움직임 줄이기 · 기간이 바뀌거나, 화면에서 사라지면 스프링을 멈추고 바로 정리
- 누름 막기: 방향이 "x" 로 정해졌거나 움직이던 장을 장 칸(.hc-stack) 안에서 잡았으면(점 · 단추를 누른 것은 막지 않음), 뗀 뒤 400ms 안의 click 하나를 onClickCapture 에서 막음. 키보드 click(detail 0)은 막지 않음
- 움직임 줄이기: 그리기 없이 방향 판정 뒤 놓은 거리를 swipeDirection 으로 보고 바로 go()

### 상태 — use-hero-carousel.ts
- 지금의 onTouchStart · onTouchEnd · touchX 를 지우고 위 훅을 씀
- 멈춤 조건에 "만지는 중 · 자리 잡는 중"을 더함(hover · focused 와 같은 ref 방식). pointerdown 에 켜고 자리를 잡은 뒤 끔. 남은 시간 계산은 지금 것 그대로
- 한 장만 있는 기간(inPeriod 아님)에는 훅이 아무것도 하지 않음

### 안내판 글자 넘김 — dec-sea/use-flap-once.ts
- 장이 켜질 때 바깥에 [data-drag] 가 있으면(밀어서 들어옴) data-flip 을 붙이지 않고 관찰을 끝냄. 이미 보인 글자를 다시 접지 않음 · 그 뒤 다시 들어와도 넘기지 않음
- 자동 넘김 · 점 · 단추로 처음 들어오면 지금처럼 한 번 넘김

### 모양 — carousel.css
- html[data-hero="sea"] .hc > :not(.rt): touch-action: pan-y pinch-zoom (환율 띠는 움직임 줄이기에서 가로 스크롤을 써야 해 뺌)
- .hc-stack[data-drag]: overflow-x: clip · 안쪽 .hc-slide 는 transition: none · will-change: transform

## 파일 계획
- apps/web/src/features/home/carousel/carousel.ts · carousel.test.ts
- apps/web/src/features/home/carousel/use-hero-carousel.ts · use-hero-swipe.ts(새)
- apps/web/src/features/home/carousel/hero-carousel.tsx · carousel.css
- apps/web/src/features/home/dec-sea/use-flap-once.ts
- storybook/web/stories/home/carousel-swipe.stories.tsx(새)
- .changeset/0614-home-swipe.md (`"@hav/web": minor` · 사용자 답에 따라 바뀔 수 있음)
- .agents/specs/0614-home-swipe/**

## 계획 밖 변경 이유
-

## 위험
- 안내판 글자 넘김은 놓는 순간 시작해, 보이던 글자가 접혔다 펴짐(builder 확인) → 밀어서 들어오면 건너뜀
- 장 안에 이미 transform 을 쓰는 요소가 있음 → 장(.hc-slide) 바깥 틀만 움직임
- 장에 transform 이 걸린 동안 안쪽 position: fixed 기준이 바뀜 → hero · dec-sea CSS 에 fixed 없음(확인함)
- 터치 뒤 브라우저가 흉내 낸 mouseenter 로 자동 넘김이 멈춰 있을 수 있음 → 원래 있던 동작 · 이번에 바꾸지 않음
- 실제 손가락 느낌은 자동 검사로 볼 수 없음 → 미리보기에서 사용자가 휴대폰으로 확인

## 검증 계획
- 작업 종류: 숫자 · 동작
- 단위 carousel.test.ts: lockAxis · releaseVelocity(멈췄다 놓음 0 · 표본 1개 0) · settleTarget(위 예 모두 · 넓은 폭 240 기준). 기존 swipeDirection 확인은 그대로
- 스토리 carousel-swipe.stories.tsx (390 폭 · fullMotion · PointerEvent pointerType "touch" · 스프링은 withClock)
  - 따라오기: 방향이 정해진 뒤 움직인 만큼 장이 움직임 · 옆 장이 붙어 들어옴 · 옆 장은 inert · aria-hidden 유지
  - 이동 이벤트 하나로 끝난 빠른 손짓(닿음 → −80px 이동 한 번 → 뗌) → 다음 장 · 반대쪽은 이전 장
  - 느리게 조금 → 제자리 · 빠르게 튕김 → 다음 장 · 첫 장에서 오른쪽으로 → 마지막 장 · 알림 polite
  - 넘어가는 중 다시 잡기 → 잡은 순간 자리가 그대로
  - 세로 먼저 → 장 그대로 · pointercancel → 제자리
  - 밀고 난 뒤 click 은 막힘 · 그냥 누르기는 됨 · 입력 칸과 환율 띠에서 시작하면 장 그대로
  - 제목 줄 · 점 줄에서 시작해도 장이 따라옴 · 제목과 점 줄의 위치는 그대로
  - 미는 동안 자동 넘김 없음 · 끝난 뒤 이어감
  - 미는 동안 · 전 · 후 hero 높이와 다음 요소 위치 같음 · 페이지 가로 넘침 0 · 끝난 뒤 inline style 과 data-drag 가 남지 않음
  - 첫 장에서 밀어서 안내판으로 → data-flip 이 붙지 않음 · 점으로 처음 들어가면 붙음
  - 움직임 줄이기: 미는 동안 transform 없음 · 놓으면 바로 바뀜
- 로컬은 새로 쓰거나 고친 단위 · 스토리만. 전체는 CI. 따로 만든 Playwright 스크립트 금지

## 허점
-
