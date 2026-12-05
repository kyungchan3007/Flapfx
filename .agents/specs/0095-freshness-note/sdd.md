# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `freshness.ts` 순수 함수: 기준일 · 현재 KST 시각 → 안내 종류
- `freshness-note.tsx`: 브라우저에서만 시각을 읽어 표시 (빌드 결과에는 없음)
- 도메인 문서 FX-08 추가

## 파일 계획
- apps/web/src/shared/freshness.ts
- apps/web/src/shared/freshness.test.ts
- apps/web/src/shared/freshness-note.tsx
- apps/web/src/features/home/home.tsx
- apps/web/src/features/currencies/currency-detail.tsx
- docs/domain/fx.md
- .agents/specs/0095-freshness-note/**

## 위험
- 기록 없음

## 검증 계획
- freshness 단위 테스트
- 로컬 빌드에서 전날 값 상태 화면 · 하이드레이션 오류 확인
- `bash .agents/checks.sh`

## 계획과 달라진 점
- 기록 없음
