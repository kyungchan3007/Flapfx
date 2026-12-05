# 0457 패치(버그): 홈 움직임 줄이기 화면 불일치 (Quick · React #418)

작업 의도: [prd.md](prd.md) · [sdd.md](sdd.md)

## 원인
- `apps/web/src/features/home/carousel/use-hero-carousel.ts:31` auto 계산이 `useReducedMotion()`(서버 null · 브라우저 첫 그림 true)을 첫 그림에 바로 씀 → `data-auto` · 진행 줄 · 멈춤/재생 이름이 서버와 다름

## 고침
- 움직임 줄이기 값을 붙은 뒤에 읽는 훅(서버 값 false · `useSyncExternalStore` · 같은 파일 `useSeaPeriodNow` 방식) · 첫 그림은 서버와 같고 붙은 뒤 자동 넘김 꺼짐 · 단추 이름 바뀜
- 두 곳 이상 쓰일 수 있으니 위치는 공용(`packages/ui/src/hooks/motion/` · 폴더 훅 4개 한도 확인) 또는 홈 carousel 안 · builder 판단 · 이번 PR 은 홈 캐러셀만 바꿈
- 높이 · 아래 요소 위치 변화 없음 · 접근성: 움직임 줄이기면 자동 넘김 꺼짐 · 단추 이름이 실제 상태와 같음

## 같은 패턴 조사 (builder · 목록만 · 이번에 고치지 않음)
- `useReducedMotion()` 을 쓰는 곳 17개(lead 검색) 중 값이 첫 그림(JSX 속성 · 글 · 클래스 · 조건부 요소)에 바로 들어가는 곳만 골라 이 문서 "같은 패턴 목록"에 · 효과(useEffect) 안에서만 쓰면 해당 없음

## 파일 계획
- apps/web/src/features/home/carousel/**
- packages/ui/src/hooks/motion/**
- apps/web/e2e/**
- .agents/e2e-map.json
- .changeset/*.md
- .agents/specs/0457-reduce-motion-hydration/**
- .agents/orchestration/TASKS.md

## 같은 패턴 목록
`useReducedMotion` 값이 첫 그림(JSX)에 들어가는 곳 (lead 17곳 중 · 고치지 않음)
- `apps/web/src/features/home/blackfriday/use-bf-receipt.ts`: 줄이기면 첫 그림부터 마지막 영수증을 돌려줌(내용이 서버와 다름) · 지금 `BfHero` 를 그리는 화면이 없어 드러나지 않음
- `packages/ui/src/hooks/flap/use-flap-once.ts`(`useFlapPlay` → `FlapBoard`): `data-played` 속성만 서버와 다름(글자는 같음) · 쓰는 곳 항공권 화면 · /design
- 확인했지만 해당 없음: `use-price-route`(`armed` 가 JSX 로 가지만 첫 그림의 글 · 클래스는 같음) · `use-rate-ticker` · `use-destinations-pill` · `use-chart-timeline`(서버 값과 같은 첫 그림) · `use-count-up`(직전 값 `from` 은 화면 안에서 옮겨 온 때만) · `use-tracked-count` · 나머지는 효과 · 이벤트 안에서만

## 확인 (test)
- 새 e2e: 움직임 줄이기 컨텍스트로 홈 열기 → 콘솔 오류 0 · 자동 넘김 꺼짐 · 단추 이름 · 높이 변화 없음 · 움직임 켜짐 · 다른 페이지 그대로 · gate

## 확인 기록 (test · 9abc0b4d)
- home-carousel-reduced e2e 8/8 (넓은 화면 · 휴대폰: 콘솔 오류 0 · 자동 넘김 꺼짐 · 단추 이름 · hero 높이 · 아래 위치 같음 · 움직임 켜짐 그대로)
- 고치기 전 develop 에서는 콘솔 오류 0 두 건 FAIL (#418 재현)
- turbo 18/18 · scripts 256 · ui 부품 검증 · 루트 lockfile 0
