# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `packages/shared/src/domain/currency.ts` `fxBuckets`
  - 반복은 `rows` 그대로 (정렬 복사 없앰)
  - 반환 직전 `.sort((a, b) => a.period.localeCompare(b.period))` (예전 `fxMonthlyAverage` 와 같은 정렬)
- 최고 · 최저 · 날 수는 순서와 무관해 그대로

## 파일 계획
- builder
  - packages/shared/src/domain/currency.ts
  - .changeset/*.md (`"@hav/shared": patch` · 등급은 사용자 확인 뒤)
- test
  - packages/shared/src/domain/currency.test.ts (날짜 역순 · 섞인 입력에서 예전 식과 toBe · 결과 정렬)

## 계획 밖 변경 이유
- .agents/specs/0592-fx-notice-copy/sdd.md: PR #841 리뷰 권함 · 확정 문구(ECOS 에 고시 없음 · 출처 줄 매매기준율 뺌)로 맞춤

## 위험
- 없음에 가까움 (API 는 날짜순 입력 · 결과 같음)

## 검증 계획
- 작업 종류: 숫자 · 동작 (③) · 단위
- 로컬: 고친 테스트 · typecheck · lint · 전체는 CI

## 계획과 달라진 점
- `docs/domain/fx.md` FX-13 의 "날짜 순 합" 을 "받은 순서대로 합" 으로 고침 (파일 계획 밖 · 코드와 어긋남)
