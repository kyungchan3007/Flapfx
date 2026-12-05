# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 0278 과 같은 옮김 규칙으로 airfare-calendar.css · window-months · flights-page · price-route · budget-planner · flight-hint · 홈(ticket · destinations-pill 등) 수정
- 디자인 PR(design 라벨)

## 파일 계획
- apps/web/src/features/{travel-price,intro,home,about}/**
- apps/web/e2e/** · **/*.test.ts(x) · docs/design-tests-pending.md (test)
- .agents/specs/0279-radius-six-2/** · .agents/orchestration/TASKS.md

## 위험
- 모서리 값을 고정한 테스트 · 예전 결정과 부딪침(0278 과 같이 처리)

## 검증 계획
- 로컬 e2e · @design 깨진 개수 보고 · CI 에서 `bash .agents/checks.sh` PASS

## 계획과 달라진 점
- 기록 없음
