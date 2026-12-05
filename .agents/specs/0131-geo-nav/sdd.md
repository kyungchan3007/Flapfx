# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- 사이트 메뉴 목록에 /geo 추가 · 반응형 점검의 메뉴 개수 기대값 갱신

## 파일 계획
- apps/web/src/shared/site-nav.tsx
- apps/web/e2e-responsive/responsive.spec.ts
- .agents/specs/0131-geo-nav/**

## 위험
- 좁은 화면 메뉴 넘침

## 검증 계획
- 반응형 점검(320 · 375 · 768 · 1280) · 운영 확인

## 계획과 달라진 점
- 기록 없음 (메뉴 이름은 작업 0132 에서 "GEO 측정" 으로 변경)
