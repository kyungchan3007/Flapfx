# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 그래프 부품(line-chart · month-bars · year-chart 등)의 눈금 글자 투명도 제거
- 색 값 · 토큰 쓰는 방식은 그대로(no-raw-color 규칙)
- 디자인 PR(design 라벨) · 시안 묶음 순서대로 한 번에 PR 하나 · gate 통과 즉시 develop 머지

## 파일 계획
- packages/ui/src/** (그래프 부품)
- apps/web/src/features/{home,travel-price,currencies}/**
- apps/web/e2e/** · **/*.test.ts(x) · docs/design-tests-pending.md (test)
- .agents/specs/0288-axis-clear/** · .agents/orchestration/TASKS.md

## 위험
- 공용 부품 변경으로 의도하지 않은 그래프까지 바뀔 가능성

## 검증 계획
- 투명도를 고정한 기존 테스트 맞춤 · 로컬 미리보기 점검 · @design 개수 확인
- CI gate PASS

## 계획과 달라진 점
- 기록 없음
