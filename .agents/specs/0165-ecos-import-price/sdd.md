# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- 공식 명세 (2026-11-15 확인 · 공개 샘플 키로 실제 호출): https://ecos.bok.or.kr/api/#/DevGuide/DevSpeciflcation/OA-1040
  - `GET https://ecos.bok.or.kr/api/StatisticSearch/{키}/json/kr/{시작}/{종료}/401Y015/M/{YYYYMM}/{YYYYMM}/*AA/W` (`401Y015` 수입물가지수 · `*AA` 총지수 · `W` 원화기준)
  - 정상 `StatisticSearch.row[]` 의 `TIME` · `DATA_VALUE`(문자열, 빈 값 null) · 오류는 HTTP 200 + `RESULT.CODE`
  - 키 이용기간 2년 · 출처 표시 의무(약관 제7조) · 한도 미공개(과도하면 ERROR-602) · 2020=100 · 다음 달 15일경 발표
- series `ecos-import-price:krw` · period `YYYY-MM` · source `ecos`
- API `features/indicators/ecos.ts` (파싱 · RESULT 오류 구분) · 매달 1일 회차에서 다른 수집과 분리 · 최근 24개월 덮어씀
- 화면: /calc 과세환율 영역 아래 환율 월평균 + 수입물가 한 차트 (기존 차트 컴포넌트가 지원하는 방식)
- 담당: test 먼저(실측 응답 fixture) · builder 구현

## 파일 계획
- .agents/specs/0165-ecos-import-price/**
- .agents/orchestration/TASKS.md
- apps/api/src/features/indicators/**
- apps/api/src/index.ts
- apps/api/src/env.ts
- apps/api/.dev.vars.example
- apps/api/src/scheduled-ecos.test.ts
- apps/web/src/features/import-calc/**
- apps/web/src/features/travel-price/lib/**
- apps/web/src/app/calc/page.tsx
- apps/web/src/shared/api.ts
- apps/web/src/bff/**
- packages/shared/src/**
- docs/domain/import-calc.md

## 위험
- 인증키가 주소 경로에 들어가 로그 노출 위험
- 실제 키 · 해외 IP 호출 미확인

## 검증 계획
- 실측 응답 fixture 단위 테스트 (파싱 · 오류 · 키 없음 · 수집 분리 · 달 맞춤 · 준비 중)
- bash .agents/checks.sh · 키 발급 뒤 실제 수집 확인

## 계획과 달라진 점
- 환율 월평균 계산을 `@hav/shared/currency` 한 곳에 두고 두 기능이 다시 내보냄 (기능 폴더 직접 참조는 role-boundary 테스트가 막음) · travel-index.ts · currency.ts 수정
- apps/api/src/log.ts: ECOS 주소 경로의 인증키 가림
- 범위 검사의 그 밖의 계획 밖 목록은 base 에 섞인 0163 · 0164 변경
