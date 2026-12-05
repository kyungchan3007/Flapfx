# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- 결과 파일 추가 · 저장소의 모든 결과 파일을 읽어 검증하는 테스트
- 측정 페이지에서 손으로 쓴 표와 관련 상수 제거 · 문구 수정

## 파일 계획
- apps/api/data/geo-answers/**
- apps/api/src/features/geo/ask.test.ts
- apps/web/src/features/geo/components/geo-page.tsx
- apps/web/src/features/geo/components/geo-report.tsx
- apps/web/src/features/geo/lib/geo-view.ts
- apps/web/src/features/geo/lib/geo-view.test.ts
- docs/geo-measurement.md
- .agents/specs/0155-geo-measure-1111/**

## 위험
- 측정 방식 변경 때 화면 문구 · 표를 함께 정리하지 않은 문제 (작업 0149)

## 검증 계획
- ask.test.ts · geo-view.test.ts · 결과 파일 SQL 변환 확인
- 머지 뒤 측정 페이지 확인

## 계획과 달라진 점
- 기록 없음
