# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- 각 페이지 metadata 에 title · alternates.canonical 지정
- sitemap 항목 생성을 별도 함수로 빼서 기준일을 넣고 테스트
- 통화 상세 레이아웃에서 상세 영역을 `<main>` 으로

## 파일 계획
- apps/web/src/app/page.tsx · log/page.tsx · calc/page.tsx · prices/page.tsx · currencies/page.tsx · sitemap.ts
- apps/web/src/shared/sitemap-entries.ts · sitemap-entries.test.ts
- apps/web/src/features/currencies/currency-detail.tsx · browse-layout.tsx
- .agents/specs/0114-page-identity/**

## 위험
- 대표 주소의 .html 처리 차이로 검색엔진이 다른 주소를 고를 가능성

## 검증 계획
- sitemap-entries.test.ts
- 운영 HTML 의 title · canonical 확인

## 계획과 달라진 점
- 기록 없음
