# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 예약 처리에서 재시도 회차에도 항공권 수집 호출 · 기존 airfareDue · collectAirfare 동작 그대로 (받은 공항 건너뜀)
- 환율의 배포 훅 호출을 `requestRebuild` 로 빼서 항공권과 같이 씀
- 부를 것이 없으면 로그 없음
- 전부 빈 결과는 지금처럼 empty: 판정에서 메시지 조건 제거해 error 로 바뀌지 않게
- 항공권 실패가 환율 · 사이트 점검에 번지지 않게 기존 runJob 방식

## 파일 계획
- apps/api/src/scheduled/**
- apps/api/src/features/airfare/**
- apps/api/src/features/fx/collect/**
- apps/api/src/features/monitor/**
- docs/domain/airfare-calendar.md
- .changeset/*.md
- .agents/specs/0467-airfare-retry/**
- .agents/orchestration/TASKS.md

## 위험
- 빈 결과가 계속되면 SerpApi 무료 한도 초과 가능
- 실제 SerpApi · 운영 실행은 머지 뒤에만 확인 가능

## 검증 계획
- 구현 전 새 단위 테스트 실패 확인 → 구현 뒤 통과
- api 단위 · typecheck · lint
- 머지 뒤 월 · 수 · 금 재시도 회차 실행 기록 (데이터 지킴이 점검)

## 계획과 달라진 점
- docs/data-health.md 의 재시도 회차 설명 문장은 이 PR 밖 · data 담당이 다음 점검 때 고침
