# PRD: 무엇을 · 왜

## 문제 · 목표
- 항공권 달력 API 의 "도시별 최신 묶음" 쿼리가 D1 에서 하루 읽은 행 1위 (이슈 #852)
- 지금 쿼리는 airfare_calendar 를 바깥 · 안쪽 두 번 전체 훑음 · 묶음을 지우지 않고 쌓아 날마다 읽는 양이 늘어남
- 목표: 공항 목록(AIRFARE_CITIES)에서 출발해 공항마다 최신 fetched_on 을 기본 키로 찾고 그 묶음 줄만 읽음 · 표 전체 훑기 없음
- API 응답 · calendarOf · 경로 · 캐시는 그대로

## 애매한 곳
- 목록에 없는 공항(CDG · KUL 옛 자료)은 쿼리 결과에서 빠짐 · calendarOf 가 원래 버리므로 응답은 같음 (확인됨: 운영 D1 옛 · 새 결과 비교, 작업서)
- @hav/api 버전 등급: patch (확인됨: 응답 모양 그대로 · 안에서만 고침)

## 완료 기준
- [ ] bash .agents/checks.sh PASS
- [ ] 공항 코드는 바인딩(?)으로 · 문자열 이어 붙이기 없음
- [ ] 오래된 묶음 · 목록 밖 공항 줄이 섞여도 도시별 최신 묶음만 나오고 calendarOf 응답이 같음
- [ ] 실행 계획에 airfare_calendar 전체 SCAN 없음 (node:sqlite 로 확인 가능할 때 · 안 되면 이유를 sdd 에)
