# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 빈 상태 공통 부품 하나를 만들고 세 화면이 이유 · 링크만 넘김.
- 수집 일정 문장은 공용 도메인 파일 한 곳(ensure-fx.yml 일정과 같은 값).
- 링크: /calc → 관세청 과세환율(같은 페이지 아래) · 통화별 1년 흐름 · 여행 물가 · 여행 물가와 통화 상세는 각자 이어 볼 곳.
- 작업 종류 ③: 문구 · 동작 · 링크가 새로 생김 → 빈 상태 고정 자료로 요구마다 기능 테스트.

## 파일 계획
- packages/ui/src/** 또는 apps/web/src/shared/ui/** (빈 상태 공통 부품 하나)
- apps/web/src/features/import-calc/** · apps/web/src/features/prices/** · apps/web/src/features/currencies/**
- packages/shared/src/domain/** (수집 일정 문장)
- .changeset/*.md
- *.test.ts · apps/web/e2e/** · .agents/e2e-map.json (test)
- .agents/specs/0346-empty-states/** · .agents/orchestration/TASKS.md

## 위험
- 수집 일정이 바뀌면 문장이 틀려짐 → 문장을 한 곳에 둠.

## 검증 계획
- 단위 · e2e(빈 상태 고정 자료): 세 화면의 이유 · 다시 받는 시각 · 링크.
- CI gate.

## 계획과 달라진 점
- packages/shared/package.json exports 에 ./fx-schedule 한 줄(새 공용 파일 내보내기).
- 예산 카드 안 빈 상태는 카드 속 카드로 조금 무거움(test 관찰) · 기능 문제가 아니라 그대로 둠.
