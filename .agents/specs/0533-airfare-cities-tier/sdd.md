# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- serpapi.ts AIRFARE_CITIES 각 줄에 `days` (수집 요일 등급) 와 `onScreen` 추가
  - `days`: `"mwf" | "mf" | "m"` · 순서는 지금 순서 유지 + 끝에 새 4곳 (FUK · HKG · TPE · PVG) · 순서 바꾸기는 2단계 화면 작업
  - 파리(CDG) · 쿠알라룸푸르(KUL): `"m"`
  - `onScreen`: 새 4곳만 false
- due.ts
  - `isAirfareDay` 는 그대로(월 · 수 · 금 아니면 회차 건너뜀)
  - `airfareDue(today, fetched)`: 오늘 요일이 그 도시 등급에 들 때만 · 이미 받은 곳 뺌 · 순서 유지
  - 등급 → 요일 표 하나(`AIRFARE_DAYS`)로 둠
- calendar.ts: `onScreen` 이 false 인 도시는 응답에서 뺌 (1단계 화면 그대로)
- collect.ts: 바꾸지 않음 (airfareDue 결과만 씀 · 모르는 공항 거르기는 AIRFARE_CITIES 기준 그대로)
- docs/domain/airfare-calendar.md AIR-02: 등급별 요일 · 한 달 최대 호출(1단계 234 · 2단계 224) · 재시도 여유

## D1 하루 양 (작업 0500)
- 쓰기: 도시 하나 약 42줄 · 월요일 최대 20곳 ≈ 840줄 · 수요일 14곳 ≈ 590줄 · 지금(16곳 ≈ 670줄)과 비슷 · 한도 10만의 1% 안팎
- 읽기: 그날 받은 도시 확인 · 달력 응답은 도시별 최근 묶음만 · 변화 작음

## 파일 계획
- builder
  - apps/api/src/features/airfare/sources/serpapi.ts
  - apps/api/src/features/airfare/due.ts
  - apps/api/src/features/airfare/calendar.ts
  - docs/domain/airfare-calendar.md
- test (작업 종류: 숫자 · 동작이 바뀜 → 요구마다 단위 테스트)
  - apps/api/src/features/airfare/due.test.ts
  - apps/api/src/scheduled/airfare.test.ts · airfare-retry.test.ts (등급 반영 · 필요한 것만)
  - apps/api/src/features/airfare/routes.test.ts 또는 calendar 단위(새 4곳 빠짐 · 있는 파일에)
  - 깨지는 기존 테스트(serpapi.test · collect.test · store.test 의 16곳 고정값)
- lead
  - .agents/specs/0533-airfare-cities-tier/**

## 계획 밖 변경 이유
- docs/data-health.md (data): SerpApi 한도 계산이 16곳 · 208회로 남고, 재시도 회차 설명이 실제 동작(그날 못 받은 공항만 다시)과 달라 이 작업에 맞춰 고침 · 한 번에 PR 하나라 같은 PR 에 넣음

## 위험
- 화면(web)은 빌드 때 달력 응답을 읽음 → onScreen 으로 막지 않으면 새 도시 칩이 판 끝에 섞임
- 첫 수집: 운영 반영 뒤 첫 월 · 수 · 금 첫 회차 · 운영 반영은 사용자 확인 뒤
- 버전: @hav/api 수집 동작 변화 → 등급은 머지 전 사용자 확인 (제안: minor · 수집 도시 추가)

## 검증 계획
- test: 단위 · typecheck · 테스트 파일 lint · e2e 없음(화면 변화 없음)
- 게이트 PASS · 머지
- 첫 수집 확인: 새 4곳은 달력 응답에서 빠져 공개 API 로 볼 수 없고 D1 직접 조회는 하지 않음
  - 운영 반영 뒤 첫 회차의 Workers 로그(airfare_scheduled)에 실패 공항이 없는지는 사용자가 봄 (공항별 줄 수는 로그에 없음)
  - 2단계에서 화면에 나올 때 자료 유무를 다시 확인

## 허점
