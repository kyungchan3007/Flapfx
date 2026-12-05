# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- 기능 폴더 · 공용 문구 · 문서를 훑어 캐주얼 표현 교체 · 문구를 기대하는 테스트 함께 수정

## 파일 계획
- apps/web/src/app/not-found.tsx
- apps/web/src/features/home/** · apps/web/src/features/import-calc/** · apps/web/src/features/travel-price/** · apps/web/src/features/log/** · apps/web/src/features/currencies/**
- apps/web/src/shared/freshness.ts · freshness.test.ts
- packages/shared/src/currency.ts · packages/shared/src/*.test.ts
- README.md · docs/**
- .agents/specs/0123-formal-copy/**

## 위험
- 문구 검사가 없어 같은 지적 반복 가능

## 검증 계획
- 테스트 · 운영 HTML 문구 확인

## 계획과 달라진 점
- 기록 없음
