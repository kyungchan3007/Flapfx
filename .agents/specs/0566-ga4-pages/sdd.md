# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 저장은 기존 team_snapshots JSON (DB 열 추가 없음 · 작업 0349 와 같은 결론)
- 페이지별 머문 시간
  - ga4-sync.ts ENGAGEMENT_METRICS 에 userEngagementDuration 추가
  - engagement.ts engagementRows: 머문 시간(초) · 사용자 수 activeUsers 도 같은 요청에 (날짜별 사람 판별과 같은 지표) (1명당 평균 = 머문 시간 ÷ 사용자 · human-view 와 같은 식)
  - snapshots.ts EngagementRow · parseEngagement: 새 칸은 없어도 통과 · 없으면 null (예전 JSON 이 통째로 null 이 되지 않게)
  - 계약 packages/shared/src/contracts/ga4.ts PageEngagement 에 nullable 칸 (.default(null))
- 검색 나라
  - 새 sync/search-countries.ts: 측정기준 customEvent:country · eventName 거름 home_search_pick · 지표 eventCount · 기간은 다른 요청과 같음
  - 새 스냅샷 키 ga4-search-countries (snapshot-keys.ts)
  - GA4 가 맞춤 측정기준 없음 오류를 주면 이 요청만 건너뜀 · 경고 한 줄 · 다른 스냅샷은 그대로 씀 (예전 값을 지우지 않음)
  - 계약 Ga4Report 에 searchCountries (nullable · .default(null))
  - summary.ts 에서 읽어 붙임
- 어드민 (apps/admin/src/features/traffic)
  - engagement-table: 평균 머문 시간 열 · 빈 값은 "–"
  - 새 search-country-table + 보기 계산(view): 횟수 내림차순 · TRAVEL_COUNTRIES 로 한국어 이름 · 없으면 코드
  - traffic-body 에 새 표 자리 · 자료 없음 · 수집 전 문구
- 계산 · 문구 만들기는 view(.ts)로 · tsx 에 로직 없음 (코드 구조 기준)

## 파일 계획
- builder
  - apps/api/scripts/ga4-sync.ts
  - apps/api/src/features/ga4/sync/engagement.ts
  - apps/api/src/features/ga4/sync/search-countries.ts (새)
  - apps/api/src/features/ga4/snapshots.ts
  - apps/api/src/features/ga4/summary.ts
  - apps/api/src/features/ga4/store.ts (읽는 키 목록에 새 키 · 계획 밖이던 것 test 가 찾음)
  - apps/api/src/db/snapshot-keys.ts
  - packages/shared/src/contracts/ga4.ts
  - apps/admin/src/features/traffic/engagement-table.tsx · engagement-view.ts(있으면 · 없으면 새)
  - apps/admin/src/features/traffic/search-country-table.tsx (새) · search-country-view.ts (새)
  - apps/admin/src/features/traffic/traffic-body.tsx
  - .changeset/*.md (@hav/api · @hav/shared 등급은 사용자 확인)
- test
  - apps/api/src/features/ga4/sync/engagement.test.ts
  - apps/api/src/features/ga4/sync/search-countries.test.ts (새)
  - apps/api/src/features/ga4/summary.test.ts · snapshots 읽기 (예전 JSON)
  - packages/shared/src/contracts/ga4.test.ts
  - apps/admin/src/features/traffic/*view.test.ts (평균 · 빈 값 · 나라 이름 · 순서)
  - storybook 어드민 유입 화면 스토리 (pages.stories)
  - apps/api/src/features/ga4/store.test.ts
- .agents/specs/0566-ga4-pages/**

## 위험
- parseEngagement 가 엄격해 새 칸을 필수로 두면 예전 자료가 모두 사라짐 → 없어도 통과 · null
- 맞춤 측정기준 없음 오류로 GA4 수집 전체가 멈춤 → 그 요청만 감싸 건너뜀
- 사용자 0 인 페이지 평균 → 나눔 없이 빈 값
- 나라 값이 세 글자 코드가 아닌 경우 → 코드 그대로 보여 줌 (지어내지 않음)
- 나라 값이 빈 글 · (not set) 인 행 → 나라가 아니라 버림 (등록 전 이벤트가 모임)
- @hav/api · @hav/shared 변경 기록 등급 → 머지 전 사용자 확인

## 검증 계획
- 단위: 수집 요청 모양 · 파싱(예전 · 새 JSON) · 오류 건너뜀 · 어드민 보기 계산
- 손 실행: 사용자가 맞춤 측정기준을 등록한 뒤 ga4 수집 한 번 (등록 전에는 경고 확인)
- 리뷰(review 자리) · CI gate (Full)

## 허점
-
