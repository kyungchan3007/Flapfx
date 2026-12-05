# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `describe.ts` 순수 함수가 설명 글 생성 · 기준일 필수 (미리보기 캐시가 오래 남음, FX-01)
- 통화 페이지 메타데이터에 description · canonical
- `share-button.tsx`: navigator.share, 없으면 클립보드 복사

## 파일 계획
- apps/web/src/features/currencies/describe.ts
- apps/web/src/features/currencies/describe.test.ts
- apps/web/src/features/currencies/share-button.tsx
- apps/web/src/features/currencies/currency-detail.tsx
- apps/web/src/app/currencies/**
- .agents/specs/0093-currency-share/**

## 위험
- 기록 없음

## 검증 계획
- describe 단위 테스트
- 로컬 빌드 JPY.html 메타 확인 · 1280 · 375 화면
- `bash .agents/checks.sh`

## 계획과 달라진 점
- 기록 없음
