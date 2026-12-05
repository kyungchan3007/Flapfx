# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 그래프 눈금 · 달력 요일 · 가격 · 달 이름 · 홈 판정 글 · 인트로 · 통화 상세 · 여행 물가의 12px 미만 글자를 12px 로 · 음수 자간 0
- 그래프 왼쪽 여백 · 가로 눈금 폭 계산을 12px 기준으로
- 디자인 PR(design 라벨)

## 파일 계획
- packages/ui/src/** (그래프 · 부품 · tokens.css)
- apps/web/src/shared/**
- apps/web/src/features/{home,currencies,travel-price,import-calc,intro,about}/**
- apps/web/src/app/globals.css
- apps/web/e2e/** · apps/web/src/**/*.test.ts(x) · packages/ui/src/**/*.test.ts(x) · .agents/e2e-map.json · docs/design-tests-pending.md (test)
- .agents/specs/0272-min-12/** · .agents/orchestration/TASKS.md

## 위험
- 글자가 커져 그래프 눈금 · 달력 칸이 겹치거나 넘침
- 그려지며 커지는 그래프 꼬리표를 중간 크기로 잘못 재는 측정 흔들림

## 검증 계획
- 새 e2e min-12: 홈 · 여행 타이밍 · 여행 물가 · 통화 상세 · 직구 · 소개를 1280 · 390 에서 보이는 글자(SVG 는 배율 반영) 12px 미만 0 · 가로 넘침 0
- 그래프 꼬리표는 자리 잡을 때까지(최대 6초) 다시 재고 끝난 크기로 판정

## 계획과 달라진 점
- 잘못 들어간 임시 파일을 커밋해 뒤 커밋에서 삭제
