# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 캐러셀 훅이 지금 장을 html data 속성 하나(data-slide)로 알림 · 헤더와 React 상태를 나누지 않음
- 헤더 색은 첫 페이지 CSS 선택자로: head 스크립트가 정하는 html[data-hero="bf"] + 캐러셀 있는 페이지 + data-slide 가 sea 아님 → 블프 바탕 토큰
- 글자 · 로고 · 초점 고리는 data-surface=dark 그대로

## 파일 계획
- builder: apps/web/src/features/home/carousel/{use-hero-carousel.ts,carousel.css} (필요하면 hero-carousel.tsx 속성만)
- test: apps/web/e2e/home-carousel.spec.ts (헤더 색 검사 더함)
- .agents/specs/0386-nav-color/** · .agents/orchestration/TASKS.md

## 위험
- 선택자가 NavBar 구조(header[data-surface=dark] · nav > ul)에 기대어 구조 변경 시 깨짐
- 헤더 안 다른 면(휴대폰 펼친 메뉴)을 놓칠 가능성

## 검증 계획
- e2e: 장별 헤더색 = hero 색 · 첫 그림 검정 · 다른 페이지 그대로 · 390 메뉴 펼침

## 계획과 달라진 점
- 휴대폰 펼친 메뉴 패널 색도 같은 선택자로 맞춤(처음엔 놓쳤다가 test 가 발견)
