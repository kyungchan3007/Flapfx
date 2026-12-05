# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- indexnow-lib 의 날짜 필터를 이틀 범위로 바꾸고 자정 경계 테스트 추가 · 문서 갱신

## 파일 계획
- apps/web/scripts/indexnow.ts
- apps/web/scripts/indexnow-lib.ts
- apps/web/scripts/indexnow-lib.test.ts
- README.md
- docs/geo-measurement.md
- .agents/specs/0146-indexnow-window/**

## 위험
- 지연이 하루를 넘기면 다시 누락
- 작업 0144 에서 GitHub 예약 지연을 알면서 "오늘" 만 보낸 설계 판단

## 검증 계획
- indexnow-lib.test.ts · 머지 뒤 수동 실행

## 계획과 달라진 점
- 기록 없음
