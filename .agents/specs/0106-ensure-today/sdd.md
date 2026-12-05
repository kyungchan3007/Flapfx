# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- 다시 하는 예약과 같은 dailyFx 를 부르는 엔드포인트 추가
- 누구나 부를 수 있으므로 제한: 평일 · 한국 11:30 이후 · 마지막 수집 시작 20분 안이면 건너뜀 · 응답에 출처 메시지 없음 · 토큰 없음
- ensure-fx.yml 은 호출만 담당

## 파일 계획
- apps/api/src/features/fx/ensure.ts
- apps/api/src/features/fx/ensure.test.ts
- apps/api/src/features/fx/routes.ts
- apps/api/src/features/fx/store.ts
- .github/workflows/ensure-fx.yml
- docs/domain/fx.md
- .agents/specs/0106-ensure-today/**

## 위험
- 공개 엔드포인트 남용: 시간 · 간격 조건으로 제한
- 원인 가정을 확인 없이 쌓는 문제 (작업 0094)

## 검증 계획
- ensure.test.ts 단위 테스트
- 배포 뒤 직접 호출해 오늘 값 · 다시 빌드 확인

## 계획과 달라진 점
- 기록 없음
