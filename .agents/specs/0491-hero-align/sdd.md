# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- carousel.css: .hc-slide · 장 바탕(.hp-hero · .sb) 세로 정렬을 위로 · 캐러셀 안 .hp-copy 는 칸 위에 붙임(탑승권 · 엽서와 가운데 맞춤 안 함)
- sea-board.css 900 이상: 위 여백 · 좌우 여백을 .hp-inner 와 같은 clamp · 줄 auto auto 1fr · 칸 1:1 · 안내판 위 정렬 · 제목 크기 .hp-h1 과 같은 clamp · 900 ~ 1099 의 2.5rem 덮어쓰기 삭제
- sea-board.css 359 이하: 제목 1.875rem · 설명 0.9375rem 덮어쓰기 삭제(기본 hero 는 좁아도 제목 2.25rem · 설명 1.125rem)
- 변경 기록: 운영 화면 디자인 → .changeset "@hav/web": patch

## 파일 계획
- .agents/specs/0491-hero-align/**
- apps/web/src/features/home/carousel/carousel.css
- apps/web/src/features/home/dec-sea/sea-board.css
- .changeset/*.md

## 계획 밖 변경 이유

## 위험
- 짧은 장은 아래가 비게 됨(0398 이 피하려던 것): 글 시작점을 맞추는 것이 우선 · 빈 곳은 아래에만
- 안내판 칸이 좁아져 표가 넘칠 수 있음: 900 · 950 · 1024 폭 가로 넘침 확인
- hero 높이 변화: 캐러셀 칸 높이는 가장 긴 장 기준 · 정렬만 바뀌어 동적 움직임 없음

## 검증 계획
- 미리보기에서 위 폭 목록마다 세 장 첫 글 위치 · 제목 크기 · 줄 수 · 가로 넘침 측정

## 허점
- 0490 에서 좌우 여백만 맞추고 세로 정렬 · 넓은 화면을 재지 않음 · 장 맞춤은 전 폭 · 위 · 왼쪽 · 크기 모두 잼
