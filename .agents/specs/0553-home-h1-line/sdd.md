# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 문장 만들기는 순수 함수(신호 목록 · 날짜 → 넓은 문장 · 짧은 문장 · 강조 조각) · 화면 tsx 에 로직 두지 않음
- 넓은 · 짧은 문장 둘 다 h1 안에 두고 640 기준 CSS 로 하나만 보임 (화면 읽기는 보이는 쪽만)
- 캐러셀(hero-carousel) 위 · hero 안쪽에 둠 · 높이는 CSS 로 고정 (값은 시안 mock-b.mjs)
- 슬라이드 제목 세 곳 h1 → h2 · class 그대로
- 강조 색은 기존 "12월" 강조 토큰

## 파일 계획
- apps/web/src/features/home/carousel/hero-carousel.tsx 또는 home.tsx (h1 자리 · builder 판단)
- apps/web/src/features/home/** 새 문장 함수 · 그 테스트
- apps/web/src/features/home/dec-sea/sea-card-hero.tsx · sea-board-hero.tsx · timing/hero-section.tsx (h1 → h2)
- apps/web/src/features/home/dec-sea/sea-copy.ts (lede)
- 홈 CSS (제목 줄 · 높이)
- apps/web/src/features/prices/route/price-route.tsx · apps/web/src/checks/prices-route.test.ts (여행 물가 설명 줄 · 덧붙임)
- 테스트: 문장 함수 단위 · 홈 h1 하나 · 270~1600 한 줄 (test)
- .changeset/*.md (web 등급 · 사용자 확인)
- .agents/specs/0553-home-h1-line/**

## 위험
- h1 → h2 를 찾는 기존 e2e · 스토리 깨짐 → test 가 먼저 고침
- 슬라이드 h2 로 바꿔 기본 글자 모양이 달라짐 → class 그대로 · 화면 비교

## 검증 계획
- 단위 · e2e · 270~1600 폭 한 줄 · hero 높이 전후 · 대비

## 계획과 달라진 점
- 낮은 편 0개면 제목은 "오늘 환전 타이밍" 만 (시안에 없던 경우 · lead 결정)
- hero 높이는 prd(+17/+31) 기준 · mock-b.mjs 주석(높이 그대로)과 다름
- packages/ui/src/tokens.css 에 --hav-car-title(흰색 82%) 한 줄 · 값으로 쓰지 않고 토큰으로
- 360 미만 13px · 299 이하 12px (한 줄 유지 · 시안 밖)
