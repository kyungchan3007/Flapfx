# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- carousel.css: 0491 변경 되돌림 · 899 이하 미디어 안에서만 .hc-slide · .hc .hp-hero · .hc .sb 세로 정렬을 위로
- sea-board.css: 900 이상 컨테이너 규칙을 0491 이전으로 되돌림 · 359 이하 제목 · 설명 크기 덮어쓰기 삭제는 유지
- 변경 기록: 0491 문구를 "휴대폰 화면에서" 로 고침

## 파일 계획
- .agents/specs/0492-hero-align-mobile/**
- apps/web/src/features/home/carousel/carousel.css
- apps/web/src/features/home/dec-sea/sea-board.css
- .changeset/hero-slides-align.md

## 계획 밖 변경 이유

## 위험
- 데스크톱 되돌림 누락: 900 · 1024 · 1440 · 1600 폭 값을 0491 이전 측정값과 비교

## 검증 계획
- 브랜치 미리보기에서 데스크톱 · 모바일 폭 측정

## 허점
- "반응형" 을 전 폭으로 읽음 · 사용자 말의 범위(모바일)를 작업서에 먼저 적고 확인할 것
