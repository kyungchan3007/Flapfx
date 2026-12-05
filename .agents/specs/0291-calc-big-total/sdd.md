# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- calc-result 의 큰 숫자를 `r.priceKrw` 에서 `r.tax.total` 로, 합계가 없으면 물건 값
- 휴대폰 긴 금액 글자 줄이기는 합계 기준
- calc-tag-top 안 흰 점 요소 삭제

## 파일 계획
- apps/web/src/features/import-calc/**
- apps/web/e2e/** · **/*.test.ts(x) (test)
- .agents/specs/0291-calc-big-total/** · .agents/orchestration/TASKS.md

## 위험
- 값의 뜻이 바뀌어 docs/domain 직구 계산 규칙과 어긋날 가능성: 대조 필요

## 검증 계획
- 한도 안 · 400달러 관세율 8% · 관세율 없음 상태별 큰 숫자 기능 테스트
- 흰 점 없음 · 값이 바뀌어도 아래 칸 안 밀림 · 휴대폰 긴 금액(1280 · 390)
- CI gate PASS

## 계획과 달라진 점
- 기록 없음
