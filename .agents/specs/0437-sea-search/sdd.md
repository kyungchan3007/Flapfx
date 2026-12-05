# SDD: 어떻게

> 요구사항: [prd.md](prd.md) · 시안 `.tmp/sea-search-mock/` (board.png · air-board.png · 장별 now/fix 캡처 · air.mjs · shot.mjs 값 참고)

## 접근
- PR 별 접근은 아래 "PR 1 접근" · "PR 2 접근" 절

## 파일 계획
- PR 별 파일 계획은 아래 "PR 1 파일 계획" · "PR 2 파일 계획" 절

## 나눔 (PR 두 개 · 차례로)
- PR 1 (지금): 홈 hero 엽서 장 · 안내판 문구 · 넷째 칸 · 안내 (화면 · 웹만)
- PR 2 (claude-desktop 답 뒤): 항공권 수집 8곳 추가 (API · /flights 칩 늘어남) · 이 문서 "PR 2" 절

## PR 1 접근
- 검색: `dec-sea/sea-deck.ts` `isSeaHit` → 동남아 나라(SGP THA VNM MYS IDN PHL KHM LAO)면 통과 · "동남아" 입력은 21곳 목록(넘치면 목록 안 스크롤 · 활성 항목 scrollIntoView)
- 공항 코드: `dec-sea/sea-places.ts` 에 확실한 17곳 표(작업서 목록) · 나머지 4곳은 null → 코드 칸 비움
- 고른 뒤: 엽서 없는 도시 → 같은 나라 엽서 앞으로 · 없으면(KHM · LAO) 그대로 · 칩 눌림 없음
- 숫자 칸 제목 "나라 도시" · 머리 오른쪽 "{나라} 기준"
- 넷째 칸: 공용 숫자 칸(`shared/facts/facts-card.tsx` · HeroPickFacts)에 넷째 칸 옵션(기본 끔 · 기본 hero 그대로) · 값은 빌드 때 `api.airfareCalendar()` → 그 도시 공항 12월 출발 · 오늘 이후 최저 왕복 → "44.6만원" + "12/3 출발" · 없으면 null → "—"
  - 오늘 이후 판정: 빌드 시각 기준(정적 빌드) · 빌드가 매일 돌아 하루 늦을 수 있음 → 가정으로 기록
- 안내 한 줄: 없는 값 이름만 모아 "환율 · 항공권 가격이 확인되지 않습니다." 등 · nowrap · 자리 = 환율 없으면 90일 막대 자리 · 환율 있으면 설명 줄 자리(높이 안) → 캡처 claude-desktop 확인
- 문구: `dec-sea/sea-copy.ts` sea-sub · 안내판 제목
- 데이터: `app/page.tsx` 에 `api.airfareCalendar()` 추가 → `home.tsx` → 동남아 장
- 접근성: 넷째 칸 한 묶음 낭독 · "—" "값 없음" · 안내는 숫자 칸 알림(sea-announce) 한 줄에 함께 · 칸 전체 live 아님 · combobox aria-controls · 대비 4.5

## PR 1 파일 계획
- apps/web/src/features/home/dec-sea/**
- apps/web/src/features/home/hero/** (공용 부품 옵션만)
- apps/web/src/shared/facts/** (넷째 칸 옵션 · 기본 그대로)
- apps/web/src/shared/trip/use-trip-switcher.ts (제안 거르기 · 목록 스크롤)
- apps/web/src/features/home/home.tsx · apps/web/src/app/page.tsx
- packages/shared/src/domain/travel.ts (공항 코드를 여기 둘 경우만)
- .changeset/*.md
- 테스트(test): dec-sea/*.test.ts · shared/facts/*.test.ts · apps/web/e2e/home-sea.spec.ts · e2e/fixtures/** · .agents/e2e-map.json
- .agents/specs/0437-sea-search/** · .agents/orchestration/TASKS.md

## PR 2 (보류 · claude-desktop 답 뒤)
- apps/api/src/features/airfare/sources/serpapi.ts `AIRFARE_CITIES` 8곳 더함(CEB DPS KUL HKT CNX HAN SGN CXR)
- docs/domain/airfare-calendar.md AIR-02 · due.ts 주석 · due.test.ts 한도 104 → 208 (test)
- /flights 칩 16곳 화면은 claude-desktop 시안 · 지시대로
- 사용자 결정(12-03 07:49 · claude-desktop 경유): 칩 줄바꿈 금지 · 옆으로 넘기기(캐러셀) 또는 더보기 · 방식은 claude-desktop 시안 확인 뒤 알림 → 그때까지 PR 2 멈춤
  - PR 2 파일 계획에 apps/web/src/features/flights/calendar/** 더해질 예정

## PR 2 접근 (사용자 결정 B 더보기 · 12-03 08:18)
- 시안: `.tmp/flights-chips-mock/proto/index.html`(눌러 보는 페이지 · "B 더보기" · `.mk-b` · `.mk-more` · `.mk-pane` · 파일 끝 동작 스크립트) · `board.png`
- API: `AIRFARE_CITIES` 8곳 더함(CEB DPS KUL HKT CNX HAN SGN CXR · 묶음 표시 필요하면 `group: "sea"` 같은 칸) · AIR-02 문구 · due.ts 주석 · due.test 한도 208(test)
- /flights 칩(`features/flights/calendar/`): 한 줄 · 줄바꿈 없음 · 들어가는 칩만 남기고 나머지는 판 · 끝에 "도시 N곳 더 ▼" / 좁으면 "+N ▼"(이름 "도시 N곳 더 보기") · 열리면 "접기 ▲" · aria-expanded
  - 판: 칩 줄 아래 6px 겹쳐 뜸(아래 안 밀림) · 묶음 "다른 도시"(잘린 원래 칩) · "동남아"(새 8곳) · 길면 판 안 스크롤 · 고르면 닫힘 · Esc 닫힘 → 초점 더보기 단추 · 폭 바뀌면 다시 계산
  - 판 안 도시를 골랐을 때 표시(lead 결정): 더보기 단추 바로 앞에 고른 칩 하나를 눌린 상태로 붙여 보임(줄에서 마지막 칩 자리를 대신 · 줄 칸 수 그대로) · 캡처로 claude-desktop 확인
  - 받은 적 없는 도시는 지금처럼 칩 없음(첫 수집 전 "동남아" 묶음은 받은 도시만)
- 홈 hero 넷째 칸은 PR 1 그대로 · 수집 뒤 자동으로 값이 생김
- 색 토큰만 · 초점 표시 · 44px · 키보드 열고 닫기 · 높이: 판은 겹쳐 떠 달력 높이 그대로

## PR 2 파일 계획
- apps/api/src/features/airfare/** (sources/serpapi.ts · due.ts 주석 · calendar.ts 필요 시)
- docs/domain/airfare-calendar.md
- apps/web/src/features/flights/calendar/**
- packages/shared/src/contracts/** (도시 묶음 칸을 응답에 넣을 경우만 · 넣으면 lead 에게 알림)
- .changeset/*.md
- 테스트(test): apps/api/src/features/airfare/*.test.ts · apps/web/src/features/flights/calendar/*.test.ts · apps/web/e2e/flights*.spec.ts · e2e 새 spec · fixtures · .agents/e2e-map.json

## 계획 밖 변경 이유
<!-- 경고가 뜬 파일과 이유 -->

## 위험
- 넷째 칸으로 숫자 칸 폭이 좁아져 390 에서 줄바꿈 → nowrap · 글 크기는 시안 값 · 높이 검사
- 빌드에 airfareCalendar 호출 추가 → D1 읽기 늘어남(응답 캐시 있음)
- 공용 숫자 칸 옵션이 기본 hero 를 바꿈 → 기본값 끔 · 기존 테스트 유지

## 검증 계획
- 작업 종류 ③(숫자 · 동작 · 새 조건) → 요구마다 기능 테스트
- 단위: 21곳 통과 · "동남아" 목록 · 공항 코드 null 4곳 · 같은 나라 엽서 고르기 · 넷째 칸 최저가(12월 · 오늘 이후 · 없으면 null) · 안내 문구 조합
- e2e(새로 쓰거나 고친 spec 만): 치앙마이 · 씨엠립 고르기 · 넷째 칸 · 안내 한 줄 · 390 nowrap · 높이 같음
- 미리보기(머지 뒤): axe · keys.mjs

## 계획과 달라진 점
- 판 안 도시 고름 표시: 줄 칸 수 유지가 원칙이나 좁은 화면에서 이름이 길면 들어가는 만큼만(320 치앙마이: 도쿄 · 오사카 2칸 → 치앙마이 1칸 + "+14") · 반쯤 잘린 칩 · 줄바꿈 없음 규칙이 우선 (lead 결정 · test 알림 12-03)
- PR 2 builder 가정(lead 받음): 열린 단추 이름 '접기 ▲' · 바깥 누름 · 초점 나감에도 판 닫힘 · 판에서 고르면 초점 더보기 단추 · 좁음 기준 500px 미만 · 새 파일 calendar/airfare-chips.ts · use-city-chips.ts · city-chips.tsx
- 환율 없는 곳 숫자 칸 링크 글 '{나라} 물가 자세히 보기 ›' (확정 시안 air.mjs · 작업서 목록엔 없음 · builder 알림 · lead 승인)
- 환율 있고 다른 값만 없으면 안내가 90일 설명 줄 자리를 대신함 (sdd 가정대로)
- 새 파일 dec-sea/sea-detail.ts · .changeset/sea-search-fare.md (계획 안)

## 단위 테스트 이름 (test 제안 · lead 확정 12-03)
- `sea-deck.ts`: `isSeaHit(hit)`(8개 나라 21곳) · `seaHits(query)`("동남아" → 21곳 · 그 밖은 searchDestinations 중 동남아만) · `SEA_DECK.idOf`(치앙마이 → "BKK" · 캄보디아 · 라오스 → "")
- `sea-places.ts`: `seaAirport(city) → string | null` (17곳 · 파타야 · 보라카이 · 씨엠립 · 프놈펜 null)
- `sea-view.ts`: `seaFare(calendar, airport, today)` → `{ price, depart } | null`(그해 12월 출발 · 당일 포함 이후 최저) · `fareText(fare)` → `{ value: "44.6만원", date: "12/3 출발", spoken }`(만원 소수 한 자리 반올림) · `missingLine({ rate, price, fare })` → 한 줄 | null (순서 환율 · 물가 · 항공권 가격 · 조사는 마지막 말 기준)
- testid: `sea-fact-fare` · `sea-facts-base` · `sea-facts-note`

## PR 2 단위 테스트 이름 (test 제안 · lead 확정 12-03)
- `features/flights/calendar/airfare-chips.ts`: `fitCount(widths, available, moreWidth, gap = 8, extra = 0)` · `chipLayout(airports, fit, selected)` → `{ row, other, sea }`(판 도시를 고르면 row 마지막 칸 대신 · 밀린 원래 칩은 other 앞) · `moreLabel(count, narrow)` → `{ text, name }` · `AIRPORT_FLAG` 8곳 더함
- testid: `airfare-chip` 그대로 · `airfare-more`(aria-expanded) · `airfare-pane` · `airfare-pane-chip` · 판 묶음 role=group "다른 도시" · "동남아"(빈 묶음 없음) · 판에 넣을 것이 없으면 단추 · 판 없음
- API: `AIRFARE_CITIES` 뒤에 CEB DPS KUL HKT CNX HAN SGN CXR (id = airport · 한글 도시 이름)
