# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- frankfurter 변환에서 엔 · 루피아 값에 100 단위 적용
- 도메인 문서 FX-04 갱신

## 파일 계획
- apps/api/src/features/fx/frankfurter.ts
- apps/api/src/features/fx/sources.test.ts
- docs/domain/fx.md
- .agents/specs/0072-fx-unit/**

## 위험
- 예전 줄(1 단위)과 새 줄(100 단위)이 섞임 → 화면 `toUnit` 유지로 대응

## 검증 계획
- 출처 테스트
- `bash .agents/checks.sh` · 배포 뒤 API 확인

## 계획과 달라진 점
- 기록 없음
