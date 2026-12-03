# 계획

## 무엇을 · 왜
- /flights 출발일 달력 범례가 글 나열("파랑 싼 편" 등)이라 싼 날을 한눈에 구분하기 힘듦 → 날짜 칸 모양 견본 + 가장 싼 날 3일 칩 줄
- 시안 `.tmp/legend-faq-mock/board.png` ① · `flights-1440|390-now|fix.png` · 값 `shot.mjs`(flights 함수)
- 1) 범례 = 실제 날짜 칸 모양 견본 셋(노란 테두리 = 가장 싼 날 · 파란 숫자 = 싼 편 · 빨간 숫자 = 비싼 편 · 칸과 같은 토큰) + 아랫줄 작은 글 "가격은 만 원 단위 · 날짜를 누르면 탑승권이 바뀝니다"
- 2) 날짜 띠 위 "가장 싼 날 3일 · 앞으로 N일 중" 칩 줄 · 가격 낮은 순 3일 "12/2(수) 26.8만" · 1위 노란 테두리 · 누르면 그 날로 띠 이동 + 골라짐(날짜 누름과 같은 동작) · 자료 없으면 줄 없음 · 휴대폰 줄바꿈 없음 · 넘치면 옆으로 밀기
- 3) 높이: 줄이 생겨 달력 칸이 한 번 길어지는 것은 됨 · 누름 · 도시 바꿈 · 모션으로 높이 바뀌면 안 됨(자리 고정)

## 애매한 곳
- 견본 숫자(lead 결정): 지금 고른 도시 띠의 실제 값 · 가장 싼 날 = 최저가 · 싼 편 = 싼 편 칸 중 최저가 다음 값 · 비싼 편 = 최고가 · 그 단계 칸이 없으면 숫자 없는 견본(지어내지 않음)
- "N일" 은 받은 날 수 그대로(시안 61일은 예시) (가정)
- 같은 가격이 여럿이면 이른 날짜 먼저 (가정)
- 도시마다 받은 날이 3일 미만이면 있는 만큼 · 0 이면 줄 자리는 비워 두되 높이 유지 (가정 · 작업서 3번)

## 파일 계획
- apps/web/src/features/flights/calendar/** (airfare-view.ts 계산 · 새 훅 · airfare-calendar.tsx 그리기 · airfare-calendar.css)
- .changeset/*.md
- 테스트(test): calendar/*.test.ts · apps/web/e2e/ 출발일 달력 spec · fixtures · .agents/e2e-map.json
- .agents/specs/0439-airfare-legend/** · .agents/orchestration/TASKS.md

## 계획 밖 변경 이유

## 계획과 달라진 점
- builder 가정(lead 받음): 고른 날 칩 = 파란 안쪽 테두리(시안에 고른 모양 없음 · 1위 노란 테두리 유지) · 범례 이름 '가장 싼 날' · 칩 누름 시 띠 밖 날짜일 때만 띠를 가운데로 · airfare-motion.ts 에 reveal 추가

## 접근성
- 가장 싼 날 칩 이름 "1위 12월 2일(수) 출발 267,600원" · 고른 상태 aria-pressed · 44px · 초점 표시
- 범례 견본은 aria-hidden + 글로 설명 · 대비 4.5 이상

## 완료 기준
- [ ] PR 최신 커밋 CI gate PASS
- [ ] 새 테스트(요구마다 · #348 ③): 3일 고르는 순서 · 누르면 그 날 골라짐 · 자료 없으면 줄 없음 · 누름 · 도시 바꿈 전후 높이 같음
- [ ] axe(/flights 375 · 1280) 새 위반 0 · 320~1600 줄바꿈 없음

## 허점
- spec:new 번호가 머지 안 된 작업과 또 겹침(0437 · 0438 에 이어 두 번째 → 0439 로 손으로 고침) · 같은 허점 두 번 → 하네스로 막아야 함(열린 PR · 원격 task 브랜치 번호까지 보게) · 하네스 작업은 사용자 승인 뒤 따로

## 단위 테스트 이름 (test 제안 · lead 확정 12-03)
- `airfare-view.ts`: `topDays(days, n = 3)` → `{ index, rank, date, price, name, depart }[]`(낮은 순 · 같으면 이른 날 · 있는 만큼) · `legendSamples(days)` → `{ best, low, high }`(만 원 한 자리 · 없으면 null)
- testid: `airfare-top`(제목 "가장 싼 날 N일 · 앞으로 M일 중" · N = 칩 수) · `airfare-top-chip`(data-depart · aria-pressed · aria-label) · `airfare-legend` · `airfare-sample`(data-kind best | low | high · aria-hidden)
- 칩 0개면 줄 자리만 남김(높이 유지)

## 확인 기록
- test: typecheck 6/6 · 단위 web 1156 · ui 323 · build · flights-legend 16 PASS · 높이 같음 · 320~1600 한 줄 · 칩 대비 최저 6.7 · axe 새 위반 0(환율 띠 기존)
- 달력이 화면에 들어온 지 0.1초 안에 누르면 띠가 안 옮겨짐 · 사람 속도에서는 정상이라 테스트에 0.5초 대기 · 구현 그대로 (사용자 확인 항목)
