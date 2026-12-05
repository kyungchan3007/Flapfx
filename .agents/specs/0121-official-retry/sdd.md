# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- 저장소에 "오늘 공식 값 있음" 조회 추가 · daily · ensure 판단 조건 교체
- 지난 14일 중 예비 날을 찾아 하루씩 공식 값 수집

## 파일 계획
- apps/api/src/features/fx/collect.ts · daily.ts · daily.test.ts · ensure.ts · ensure.test.ts · store.ts · routes.ts
- apps/api/src/index.ts
- docs/domain/fx.md
- .agents/specs/0121-official-retry/**

## 위험
- 예비 날이 화면에서 "정상" 으로만 보여 문제가 늦게 드러남
- 재시도 횟수 증가로 은행 API 호출 증가

## 검증 계획
- daily.test.ts · ensure.test.ts
- 배포 뒤 운영 통화 수 확인

## 계획과 달라진 점
- 기록 없음
