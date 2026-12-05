# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- 순수 함수 `monthlyDue(latest, today, publishDay)`: 오늘 일이 발표일 이상이면 지난달, 아니면 지지난달을 기대 최신 달로 보고 latest 가 없거나 그보다 앞이면 true
- index.ts 평일 첫 회차(fxDaily · 과세환율 뒤)에서 자료마다 최신 1행만 읽어 due 면 `collectKosis` / `collectEcos` · 각각 별도 catch · 키 없으면 수집 함수가 건너뜀
- D1 읽기: 평일 하루 자료당 1행
- 담당: test 먼저(경계 · due 일 때만 수집 · 실패 분리) · builder 구현

## 파일 계획
- .agents/specs/0171-indicator-backfill/**
- .agents/orchestration/TASKS.md
- apps/api/src/index.ts
- apps/api/src/features/indicators/**
- apps/api/src/scheduled-backfill.test.ts
- docs/domain/travel-price.md
- docs/domain/import-calc.md

## 위험
- 발표가 예상보다 늦으면 평일마다 호출이 반복됨 (한도 영향은 작음)

## 검증 계획
- scheduled-backfill.test.ts · monthlyDue 단위 테스트
- 배포 뒤 운영 지표 응답이 채워지는지 확인

## 계획과 달라진 점
- 기록 없음
