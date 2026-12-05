# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- admin.spec GEO 카드 · ⌘K · 숫자 단축키 · basics /geo 제목: /bff/geo 를 가짜 응답(봇 · 날짜별 · 질문 · 검색 · 인용)으로 채움.
- geo-bot-pages 콘솔 오류: /session 도 가짜 응답(안내 창 안 뜨는 200 · admin-gate.spec 방식).
- admin.spec:127 서버 그림 검사: 빌드에 자료가 없을 때(HTTP 401 문구)는 건너뜀 · 이유를 테스트에 적음.

## 파일 계획
- apps/admin/e2e/**
- .agents/specs/0352-admin-e2e-fixture/** · .agents/orchestration/TASKS.md

## 위험
- 서버 그림에 자료가 들어간다는 약속은 열쇠 없는 빌드에서 검증할 수 없음.

## 검증 계획
- 어드민 e2e 로컬 실행 · main PR 전체 e2e.

## 계획과 달라진 점
- 실패는 여섯이 아니라 열 가지(로그가 잘려 있었음): 가로 막대 숫자 · 움직임 줄이기 · basics /geo 큰 제목 · 카드 · 읽는 법은 같은 원인으로 테스트에서 고침.
- log-today-gate:47 은 코드 원인: record-card.tsx 실패 줄 키가 PR 주소라 같은 PR 실패 둘이면 겹침(0341 버그) → 키를 실행 주소로(builder · apps/admin/src/features/log/records/record-card.tsx).
