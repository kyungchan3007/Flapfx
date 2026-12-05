# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- collect 에 5xx 한정 재시도 옵션 · daily 에서 첫 회차만 재시도 켬
- index.ts 예약 처리에서 결과를 기다리도록 변경

## 파일 계획
- apps/api/src/features/fx/collect/collect.ts
- apps/api/src/features/fx/collect/collect.test.ts
- apps/api/src/features/fx/collect/daily.ts
- apps/api/src/features/fx/collect/daily.test.ts
- apps/api/src/index.ts
- .agents/specs/0156-koreaexim-retry/**

## 위험
- 예약 실행 시간 제한 안에 재시도가 끝나지 않을 가능성
- 근본 원인 미확인: 이번 변경은 끊김 길이를 확인하는 실험

## 검증 계획
- collect.test.ts · daily.test.ts
- 다음 평일 12:00 수집 기록 확인

## 계획과 달라진 점
- 기록 없음
