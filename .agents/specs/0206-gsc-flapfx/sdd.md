# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- gsc.ts 속성 이름 · 주소 줄이기 규칙 변경 · gsc-sync.ts 반영
- docs/geo-measurement.md 갱신

## 파일 계획
- apps/api/src/features/geo/gsc.ts
- apps/api/src/features/geo/gsc.test.ts
- apps/api/scripts/gsc-sync.ts
- docs/geo-measurement.md
- .agents/specs/0206-gsc-flapfx/**

## 위험
- 권한이 맞지 않으면 동기화 실패: 머지 뒤 손으로 한 번 실행해 확인

## 검증 계획
- 단위 테스트 · 머지 뒤 수동 실행

## 계획과 달라진 점
- 기록 없음
