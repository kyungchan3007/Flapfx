# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 통화 상세 링크를 홈 링크와 같은 부품 · 클래스로 교체
- 링크 없는 통화에서 구간 간격이 바뀌지 않게 여백 처리
- flights-axis-week → calc-big-total → link-one 순서로 한 번에 PR 하나

## 파일 계획
- apps/web/src/features/currencies/**
- packages/ui/src/** (링크 부품)
- apps/web/src/features/{home,travel-price}/** · apps/web/src/app/** (어긋난 링크를 더 찾으면)
- apps/web/e2e/** · **/*.test.ts(x) · docs/design-tests-pending.md (test)
- .agents/specs/0292-link-one/** · .agents/orchestration/TASKS.md

## 위험
- 기록 없음

## 검증 계획
- 로컬 단위 · typecheck · lint + e2e-select 목록
- 링크 없는 통화의 간격 확인 · @design 개수
- CI gate PASS

## 계획과 달라진 점
- 링크 없는 통화는 안 보이는 같은 링크로 자리를 잡아 간격 유지
- 여행 물가 '전체 보기' 링크도 같은 모양으로 맞춤
