# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `useSyncExternalStore` 로 서버 값 false 인 움직임 줄이기 훅(같은 파일 `useSeaPeriodNow` 방식)
- `use-hero-carousel.ts` 의 auto 계산이 이 훅을 사용
- `useReducedMotion()` 사용처 17곳 중 첫 그림에 값이 들어가는 곳 조사

## 파일 계획
- apps/web/src/features/home/carousel/**
- packages/ui/src/hooks/motion/**
- apps/web/e2e/**
- .agents/e2e-map.json
- .changeset/*.md
- .agents/specs/0457-reduce-motion-hydration/**
- .agents/orchestration/TASKS.md

## 위험
- 붙은 뒤 값이 바뀌며 hero 높이 · 아래 위치가 움직일 가능성

## 검증 계획
- 새 e2e(넓은 화면 · 휴대폰): 콘솔 오류 0 · 자동 넘김 꺼짐 · 단추 이름 · hero 높이 · 아래 위치
- 고치기 전 develop 에서 같은 e2e FAIL(재현) 확인
- CI gate

## 계획과 달라진 점
- 같은 패턴 목록 결과: `use-bf-receipt.ts`(지금 그리는 화면 없음) · `use-flap-once.ts`(`data-played` 속성만 다름) · 나머지는 해당 없음 · 고치지 않음
