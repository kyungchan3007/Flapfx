# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 순수 함수는 data-check-rules.ts 에 더함 (기존 규칙과 같은 곳 · 테스트 쉬움)
  - LLM_MODEL · LLM_PRICE_PER_MTOK(입력 0.1 · 출력 0.5 달러 · 프롬프트 10만 토큰 이하 기준)
  - llmText(응답 본문) → { text, stopReason }
  - llmCost(usage, usdKrw) → { usd, krw } · llmCostLine(...) → 리포트 한 줄
- data-check.ts 는 호출 값만 바꾸고 위 함수를 씀
  - max_tokens 4000 · output_config.effort "low"
  - 응답을 받으면(성공) 비용 줄을 LLM 의견 칸 아래에 붙임 · 실패(HTTP 오류 · 시간 초과)는 비용 없음
- 원 환산은 fxRows 의 USD 최근 baseRate (unit 으로 나눔)

## 파일 계획
- apps/api/scripts/data-check.ts
- apps/api/scripts/data-check-rules.ts
- apps/api/scripts/data-check-rules.test.ts
- .agents/specs/0571-data-check-llm/**

## 위험
- 가격이 바뀌면 비용 줄이 틀림 → 상수 한 곳 · 기준일 주석
- 생각 토큰은 출력 토큰에 포함되어 청구됨 → usage.output_tokens 그대로 씀

## 검증 계획
- 단위 테스트: 비용 계산 · 원 환산 없음 · 글 없음(thinking 만) · 글 있음
- CI gate
- develop 머지 뒤 운영 반영은 사용자 · 반영 뒤 데이터 검증 손 실행으로 #704 확인

## 허점
- 기록 없음
