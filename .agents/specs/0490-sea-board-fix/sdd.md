# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- sea-board.css: .sb-in 기본 여백을 hero.css(899 이하 .hp-inner)와 같은 값으로 · 359 이하의 좌우 16px 덮어쓰기 삭제(기본 hero 는 좁아도 22px) · .sb-h 줄 간격 1.1
- sea-view.ts: boardNote 는 SEA_COPY.priceNote 만
- 변경 기록: 운영 화면 디자인 · 문구 → .changeset "@hav/web": patch

## 파일 계획
- .agents/specs/0490-sea-board-fix/**
- apps/web/src/features/home/dec-sea/sea-board.css
- apps/web/src/features/home/dec-sea/sea-view.ts
- .changeset/*.md

## 계획 밖 변경 이유

## 위험
- 359 이하에서 좌우 여백이 16 → 22 로 늘어 제목 줄바꿈이 바뀜: 글자 크기 1.875rem 덮어쓰기는 유지 · 320 폭 넘침 확인
- 안내판 장 높이가 줄어 캐러셀 칸 높이가 바뀔 수 있음: 정적 높이라 움직임 없음 · 칸 높이는 가장 긴 장 기준

## 검증 계획
- 단위: sea-view 테스트
- 미리보기에서 390 · 320 폭 두 장 글 왼쪽 위치 비교

## 허점
- 개발 설명 문장이 화면 문구로 들어감 (0436) · 작업서에 "화면 문구에 내부 사정 금지" 적기
