# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- 공식 명세 (2026-11-15 확인): 공공데이터포털 관세환율정보 https://www.data.go.kr/data/15101230/openapi.do
  - `GET https://apis.data.go.kr/1220000/retrieveTrifFxrtInfo/getRetrieveTrifFxrtInfo` · `serviceKey` · `aplyBgnDt`(YYYYMMDD) · `weekFxrtTpcd`(수입 2)
  - 응답 XML 만 · `resultCode` 00 정상 · item 의 `aplyBgnDt` · `currSgn` · `fxrt`
  - 적용 기간 일요일 ~ 토요일 (관세평가 운영 고시 제3조②) · 종료일 = 시작일 + 6일
  - 게이트웨이 오류는 `OpenAPI_ServiceResponse` 모양 · 개발계정 하루 1,000건 · 초당 30tps
- 공용 시계열 테이블 `indicator_points`: `series` · `period`(주간 YYYY-MM-DD, 월간 YYYY-MM) · `value` · `source`(kcs · kosis · ecos) · `fetched_at` · 기본 키 (series, period) 덮어씀 · 받지 못한 기간은 행 없음
- API `features/indicators/`: store(저장 · 최근 N개 읽기 · 수집 기록은 fetch_runs) · kcs(XML 파싱 · 단위 정규화 · 오류 구분) · collect(키 없으면 건너뜀 · 이번 주 있으면 건너뜀) · routes(`GET /indicators/:series?limit=` · BFF 허용 목록 추가)
- 일정: 평일 12:00 회차에서 환율 수집 뒤 별도 catch 로 과세환율 수집
- 화면: 계산 환율 선택 순수 함수 (이번 주 과세환율 우선) · /calc 아래 과세환율 영역(차이 + 주별 차트) · 기존 디자인 · 차트 패턴
- 담당: test 가 완료 기준별 테스트 먼저(FAIL 확인, 기술문서 예시 XML fixture) · builder 구현 (보호 파일은 이 작업에 한해 lead 허용)

## 파일 계획
- .agents/specs/0163-customs-rate/**
- .agents/orchestration/TASKS.md
- apps/api/src/db/schema.ts
- apps/api/drizzle/migrations/0010_*.sql
- apps/api/drizzle/migrations/meta/**
- apps/api/src/features/indicators/**
- apps/api/src/index.ts
- apps/api/src/env.ts
- apps/api/.dev.vars.example
- apps/api/src/index.test.ts
- apps/api/src/scheduled.test.ts
- apps/api/src/log.ts
- apps/api/src/log.test.ts
- apps/web/src/bff/proxy.ts
- apps/web/src/bff/*.test.ts
- apps/web/src/shared/api.ts
- apps/web/src/features/import-calc/**
- apps/web/src/app/calc/page.tsx
- packages/shared/src/**
- packages/shared/package.json
- docs/domain/import-calc.md

## 위험
- schema.ts · 마이그레이션은 보호 파일: harness-approved 전까지 CI 실패가 정상
- Workers 에서 data.go.kr 호출이 막히거나 타임아웃날 가능성 (키 발급 후 확인)
- 단위 차이(1단위 · 100단위)로 비교 값 오류 가능

## 검증 계획
- fixture 기반 단위 테스트 (파싱 · 오류 · 키 없음 · 이번 주 건너뜀 · 환율 수집 분리 · 계산기 선택 · 단위)
- bash .agents/checks.sh (보호 파일 검사 제외 PASS)
- 키 발급 뒤 실제 수집 확인

## 계획과 달라진 점
- packages/shared/src/utils/date.ts 에 `weekStartOf` 추가: 수집과 화면이 같은 주 시작(일요일) 규칙 사용
- packages/shared/package.json 에 "./indicators" 내보내기 추가 (lead 허용)
- 파일 계획은 한 줄에 경로 하나로 정리 (범위 검사가 여러 경로 · 괄호 설명을 읽지 못함)
