# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- calc-copy.ts 의 `calcHeadline` 세금 문장 변경
- 금액 줄임 순수 함수 하나 (공통 format)
- 강조 · 굴림이 "126만" 처럼 단위까지 한 덩어리가 되게 강조 규칙 조정

## 파일 계획
- apps/web/src/features/import-calc/**
- packages/shared/src/format/**
- packages/ui/src/lib/text/emphasis.ts
- apps/web/e2e/**
- .agents/e2e-map.json
- .changeset/*.md
- .agents/specs/0464-calc-tax-headline/**
- .agents/orchestration/TASKS.md

## 위험
- 반올림이 단위를 넘는 경우(예: 9,999.6만)
- 큰 금액에서 결과 카드가 몇 px 커져 아래가 밀림

## 검증 계획
- 줄임 함수 경계값 단위
- e2e 로 폭 · 금액별 물건 값 칸 위치 비교
- 접근성: 제목 대비 그대로 · 숨은 알림 원 단위 · 동작 줄이기면 굴림 없음

## 계획과 달라진 점
- packages/ui/src/lib/text/emphasis.ts: 만 · 억 · 조까지 강조 한 덩어리
- "원" 띄어쓰기: 붙여 쓰면 320 폭 큰 금액에서 세 줄이 되어 시안대로 띄어 씀
- 결과 카드 최소 높이를 최대 금액 기준으로 고정 (lead 결정 A안) · 일부 폭은 기본 상태 카드가 조금 커짐
- 범위 밖으로 남김: 1024~1031 폭에서 입력 폼 높이가 값에 따라 바뀜
