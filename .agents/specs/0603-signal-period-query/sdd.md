# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- allSignalRates 하나만 바꿈 · where 조건(since()) · select 열은 그대로
  - 정렬을 `orderBy(sql\`+${fxRates.currency}\`, fxRates.date)` 로 · 단항 + 가 붙은 통화는 색인 정렬에 쓰이지 않아 플래너가 기본 키 (date, currency) 로 기간만 찾음
  - 정렬 결과는 옛 쿼리와 같음 (통화 · 날짜 오름차순 · 기본 키라 같은 (통화, 날짜) 줄은 하나뿐 · 순서 흔들림 없음)
  - 로컬 node:sqlite 확인: 옛 `SCAN fx_rates USING INDEX fx_rates_currency_date` → 새 `SEARCH fx_rates USING INDEX sqlite_autoindex_fx_rates_1 (date>?)` + `USE TEMP B-TREE FOR ORDER BY`
  - 정렬 비용: 120일 × 통화 수 정도라 작음
- 다른 모양을 쓰지 않는 이유: 기간 안에서만 정렬되게 바꾸려면 하위 쿼리 · CTE 가 필요해 drizzle 코드가 길어짐 · + 한 글자로 같은 효과
- currencySignalRates 는 이미 `SEARCH (currency=? AND date>?)` 라 그대로
- 파일 머리 주석의 "fx_rates_currency_date 인덱스로" 설명을 실제와 맞게 고침
- 데이터 점검 워크플로(.github/workflows/data-check.yml) 쿼리는 `ORDER BY +currency, date` 로 · 보호 파일이라 별도 브랜치 task/0603-data-check-order · 별도 PR · harness-approved 는 사용자만 · 본 PR 머지와 무관

## 파일 계획
- apps/api/src/features/signal/store.ts
- apps/api/src/features/signal/store.test.ts (새)
- apps/api/src/features/signal/*.test.ts
- .agents/specs/0603-signal-period-query/**
- .changeset/signal-period-query-0603.md (등급 사용자 확인 뒤)
- (별도 PR) .github/workflows/data-check.yml

## 계획 밖 변경 이유

## 위험
- D1 플래너가 로컬 SQLite 와 다른 계획을 고를 수 있음 · data 자리가 운영 D1 EXPLAIN QUERY PLAN 으로 확인 (머지 전 필수)
- 신호 기간 줄이 아주 많아지면 임시 정렬 비용이 늘어남 · 지금 규모(120일 × 통화 수)에서는 작음
- drizzle 의 sql 조각이 orderBy 에서 그대로 `+"fx_rates"."currency"` 로 나가는지 테스트로 묶음

## 검증 계획
- 작업 종류: 숫자 · 동작 (쿼리 동작) · 화면 변화 없음
- 테스트 위치: 단위 (vitest · apps/api · apps/api/src/features/signal/store.test.ts 새로)
  - 본보기: airfare/store-latest.test.ts (내장 node:sqlite 메모리 DB + 마이그레이션 0000 의 fx_rates 표 · 0004 색인)
  - 결과 같음: 여러 통화 · 기간 밖 오래된 날짜 · 기간 경계 날짜가 섞인 표에서 기간 안 줄만 · 옛 쿼리(`order by currency, date`)와 줄 수 · 순서 · 값 같음
  - 실행 계획: allSignalRates 가 보낸 실제 SQL 의 EXPLAIN QUERY PLAN 에 `SCAN fx_rates` 없음
  - currencySignalRates 결과 · SQL 그대로
  - 새 의존성 추가 금지
- 미리보기 · 스토리북 · e2e 없음 (API 쿼리만)
- 머지 전: data 자리가 운영 D1 에서 옛 · 새 쿼리 읽기 전용 비교 · 실행 계획 · 통화별 최신 날짜 점검 → #856 댓글

## 허점
-
