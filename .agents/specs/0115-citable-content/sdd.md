# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- 요약 문장 생성을 summary.ts 순수 함수로 두고 테스트
- 비교군 목록은 공용 currency 상수에 고정
- 날짜 표시를 공용 date-text 컴포넌트(`<time>`)로 모음 · 출처 문구는 site.ts 한곳

## 파일 계획
- apps/web/src/app/about/page.tsx · apps/web/src/features/about/about-page.tsx
- apps/web/src/features/currencies/summary.ts · summary.test.ts · currency-detail.tsx · browse-layout.tsx
- apps/web/src/shared/date-text.tsx · site.ts · site-nav.tsx
- apps/web/src/features/home/home.tsx · apps/web/src/features/import-calc/calc-form.tsx
- apps/web/src/features/log/log-page.tsx · status-text.ts · status-text.test.ts
- apps/web/e2e-responsive/responsive.spec.ts
- packages/shared/src/currency.ts
- docs/geo-measurement.md · README.md
- .agents/specs/0115-citable-content/**

## 위험
- 비교군 · 대조군이 사이트 전체 변경과 섞여 효과 구분이 흐려짐

## 검증 계획
- summary.test.ts · status-text.test.ts
- 로컬 빌드 HTML 확인 · 반응형 점검

## 계획과 달라진 점
- 기록 없음
