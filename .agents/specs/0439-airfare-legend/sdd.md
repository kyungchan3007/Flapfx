# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `airfare-view.ts` 에 `topDays(days, n = 3)` · `legendSamples(days)` 계산
- 새 훅이 칩 누름을 날짜 누름과 같은 동작으로 연결 · `airfare-calendar.tsx` 는 그리기만
- testid: `airfare-top` · `airfare-top-chip` · `airfare-legend` · `airfare-sample`
- 범례 견본은 aria-hidden + 글 설명

## 파일 계획
- apps/web/src/features/flights/calendar/**
- .changeset/*.md
- apps/web/e2e/** (출발일 달력 spec · fixtures)
- .agents/e2e-map.json
- .agents/specs/0439-airfare-legend/**
- .agents/orchestration/TASKS.md

## 위험
- 도시마다 칩 줄이 생겼다 사라지며 높이가 바뀔 가능성
- 0437 PR 2(/flights 칩 더보기)와 같은 페이지 · 그 뒤 순서

## 검증 계획
- 단위(topDays · legendSamples) · flights-legend e2e
- 높이 비교 · 320~1600 한 줄 · 칩 대비 · axe · CI gate

## 계획과 달라진 점
- builder 가정(lead 받음): 고른 칩 = 파란 안쪽 테두리 · 범례 이름 '가장 싼 날' · 띠 밖 날짜일 때만 띠를 가운데로 · airfare-motion.ts 에 reveal 추가
- 달력이 들어온 지 0.1초 안에 누르면 띠가 안 옮겨짐 · 사람 속도에서는 정상이라 구현 그대로(사용자 확인 항목)
- 허점: spec:new 번호 겹침 두 번째 · 하네스 수정은 0440 으로 따로
