# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 준비된 캐러셀 4장 · 본문 · 대체 글을 그대로 게시, 표지(carousel-1)와 문구를 묶음 폴더에 복사
- 숫자는 원본 문구 파일 그대로 · 지어내지 않음

## 파일 계획
- docs/marketing/2026-11-27/{image.png,문구.md}
- .agents/specs/0392-marketing-1127/** · .agents/orchestration/TASKS.md

## 위험
- 게시 시점 신호 값이 문구 숫자와 달라질 가능성

## 검증 계획
- 게시 직전 /bff/signal/USD 대조 · 작업 종류 ①이라 새 테스트 없음 · gate 통과

## 계획과 달라진 점
- 기록 없음
