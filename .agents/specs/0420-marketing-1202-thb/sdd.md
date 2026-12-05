# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 게시한 캐러셀 1장을 image.png 로 복사
- 문구.md 에 게시물 주소 · 게시 시각 · 본문 · 해시태그 · 대체 글 기록

## 파일 계획
- docs/marketing/2026-12-02/{image.png,문구.md}
- .agents/specs/0420-marketing-1202-thb/**
- .agents/orchestration/TASKS.md

## 위험
- 게시본과 기록 숫자 불일치 · 게시 직전 대조값으로 확인

## 검증 계획
- PR CI gate
- 숫자를 신호 API 값과 대조

## 계획과 달라진 점
- 작업 번호 0419 → 0420: 같은 날 다른 작업이 0419 를 먼저 써서 작업표 충돌 · 내용은 그대로
