# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- tasks 모듈에 오늘 패치 수 집계 함수 추가 · 작업실 본문에서 블록 탑 대신 숫자 칸

## 파일 계획
- packages/shared/src/tasks.ts · tasks.test.ts
- apps/web/src/features/log/log-body.tsx
- apps/web/src/shared/three-lazy.tsx
- docs/design.md · docs/domain/build-log.md
- .agents/specs/0122-today-patch-stats/**

## 위험
- 한국 날짜 경계 계산 오류

## 검증 계획
- tasks.test.ts · 로컬 빌드 화면 확인

## 계획과 달라진 점
- 기록 없음
