# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- API: AIRFARE_CITIES 에서 CDG · KUL 줄 삭제 · 새 4곳 onScreen true · 순위 순서
  - 도쿄 · 오사카 · 후쿠오카 · 홍콩 · 방콕 · 타이베이 · 상하이 · 다낭 · 싱가포르 · 나트랑 · 하노이 · 호찌민 · 뉴욕 · 세부 · 발리 · 치앙마이 · 푸껫 · 런던
  - 달력은 모르는 공항 줄을 버림 → CDG · KUL 옛 기록은 저장소에 남고 응답에서 빠짐
  - onScreen 칸은 모두 true 가 되면 그대로 두어도 됨 (1단계 장치 · 지우지 않음)
- 웹: AIRPORT_FLAG 에 FUK · HKG · TPE · PVG · airfare-chips SEA_ADDED 에서 KUL 뺌
- 웹: 동남아 덱 START · SEA_PLACES 의 KUL → CXR 나트랑(VNM)

## 파일 계획
- builder: apps/api/src/features/airfare/sources/serpapi.ts · apps/web/src/features/flights/calendar/airfare-view.ts · airfare-chips.ts · apps/web/src/features/home/dec-sea/sea-deck.ts · sea-places.ts · docs/domain/airfare-calendar.md(AIR-02) · docs/data-health.md(한도)
- test: due.test.ts · scheduled/airfare*.test.ts · 달력 응답 테스트 · airfare-chips.test.ts · sea-view.test.ts · sea-search.test.ts (CDG · KUL · 도시 수 고정값)
- lead: .agents/specs/0547-airfare-cities-step2/** · 변경 기록(@hav/api · @hav/web 등급 사용자 확인)

## 계획 밖 변경 이유
- builder: apps/web/src/features/home/dec-sea/sea.css · 엽서 색 선택자가 공항 코드(KUL)라 CXR 로 바꿈
- test: storybook 홈 carousel · carousel-motion 스토리 · api serpapi · collect · routes · airfare-retry 테스트 · CDG · KUL · 도시 수 고정값
- 첫 화면 파리 탑승권은 공항 코드 · 환율만 씀 · 파리 수집 멈춤 영향 없음 (test 확인)

## 위험
- 새 도시 자료가 없으면 그 도시는 응답에서 빠짐 (숫자 안 만듦) · 데이터 지킴이 확인 뒤 진행
- 홈 동남아 카드 구성이 바뀜 (쿠알라룸푸르 → 나트랑)

## 검증 계획
- 단위 테스트 · CI gate · 운영 반영 뒤 달력 응답과 /budget
