# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- 결과 파일을 검증해 SQL 로 바꾸는 순수 함수 · geo-ask 스크립트에 파일 모드 추가
- 워크플로: 결과 파일 변경 머지 시 D1 저장 · 매일 예약 제거

## 파일 계획
- apps/api/scripts/geo-ask.ts
- apps/api/src/features/geo/ask.ts
- apps/api/src/features/geo/ask.test.ts
- apps/api/data/geo-answers/**
- .github/workflows/geo-ask.yml
- apps/web/src/features/geo/components/geo-report.tsx
- docs/geo-measurement.md
- README.md
- .agents/specs/0149-geo-session/**

## 위험
- `.github/workflows/geo-ask.yml` 은 보호 파일 · 사람 승인(harness-approved) 필요
- 세션 검색 결과는 API 측정과 조건이 달라 비교에 주의

## 검증 계획
- ask.test.ts · 결과 파일 SQL 생성 확인
- 머지 뒤 워크플로 실행 · 측정 페이지 확인

## 계획과 달라진 점
- 기록 없음
