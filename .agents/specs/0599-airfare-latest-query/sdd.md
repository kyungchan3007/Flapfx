# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- latestCalendarRows 하나만 바꿈 · 모양은 아래 (운영 D1 에서 실행 계획 SCAN 없음 확인됨)
  - with ap(airport) as (values (?), (?), ...) · 공항 수만큼 (?) · 바인딩은 AIRFARE_CITIES 의 airport 순서대로
  - latest as (select ap.airport, (select max(fetched_on) from airfare_calendar b where b.airport = ap.airport) f from ap)
  - select a.airport, a.fetched_on, a.depart, a.return_date, a.price from latest join airfare_calendar a on a.airport = latest.airport and a.fetched_on = latest.f order by a.airport, a.depart
- 쓰지 않는 모양: where a.airport in (...) and a.fetched_on = (select max ...) (공항 둘만으로도 많이 읽음)
- 공항 18곳 · D1 바인딩 100개 한도 안 · 목록이 100을 넘으면 깨지므로 테스트로 묶음

## 파일 계획
- apps/api/src/features/airfare/store.ts
- apps/api/src/features/airfare/store.test.ts
- apps/api/src/features/airfare/*.test.ts
- .agents/specs/0599-airfare-latest-query/**
- .changeset/airfare-latest-query-0599.md

## 계획 밖 변경 이유

## 위험
- 공항 목록에서 빠진 도시는 결과에 나오지 않음 · calendarOf 가 이미 버리는 줄이라 응답 영향 없음
- 가짜 D1 테스트는 SQL 문자열만 봄 · 실행 계획은 실제 SQLite 가 있어야 확인됨

## 검증 계획
- 작업 종류: 숫자 · 동작 (쿼리 동작) · 화면 변화 없음
- 테스트 위치: 단위 (vitest · apps/api)
  - 가짜 D1: 바인딩이 AIRFARE_CITIES 공항 코드와 같고 SQL 에 공항 코드가 직접 들어가지 않음 · 바인딩 100개 이하
  - 결과 같음: 오래된 묶음 · 목록 밖 공항 줄이 섞인 표에서 도시별 최신 묶음만 · calendarOf 응답이 옛 쿼리와 같음
  - 실행 계획: Node 22 내장 node:sqlite 에 마이그레이션 0011 표를 만들고 EXPLAIN QUERY PLAN 에 "SCAN airfare_calendar" · "SCAN a" 없음 · 새 의존성 추가 금지 · vitest 에서 안 되면 빼고 이유를 아래 허점에
- 미리보기 · 스토리북 · e2e 없음 (API 쿼리만)

## 허점
-
