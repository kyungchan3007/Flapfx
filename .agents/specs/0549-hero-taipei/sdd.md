# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- hero-pass.ts PASS_CITIES 첫 줄: { id: "taipei", city: "타이베이", currency: "TWD", code: "TPE", unit: "대만 달러" } · 주석의 파리 → 타이베이
- hero-guide.ts chips: 파리 → 타이베이
- destination-search.ts POPULAR_DESTINATIONS: ["FRA","파리"] → ["TWN","타이베이"]
- hero-pick.ts AIRPORTS: 지금 항공권 18곳 (serpapi.ts AIRFARE_CITIES 와 같은 도시 · 공항) · 주석 "8곳" 고침

## 파일 계획
- builder: apps/web/src/features/home/hero/hero-pass.ts · hero-pick.ts · apps/web/src/features/home/timing/hero-guide.ts · apps/web/src/shared/trip/destination-search.ts
- test: hero-pick.test.ts · new-home.test.ts · destinations-pill.test.ts · destinations.test.ts · 스토리(home intro · dest-pill · pick) 의 파리 고정값 · 탑승권 "대만 달러" 넘침(270 · 390 폭)
- lead: .agents/specs/0549-hero-taipei/** · 변경 기록(@hav/web · 등급 사용자 확인)

## 계획 밖 변경 이유

## 위험
- "1대만 달러" 글자가 탑승권 칸을 넘칠 수 있음 → test 가 좁은 폭 확인 · 넘치면 builder 가 칸 맞춤
- 자주 가는 곳 목록을 쓰는 다른 화면(여행지 고르기 칩)도 파리 → 타이베이

## 검증 계획
- 단위 테스트 · 스토리 · CI gate · 운영 반영 뒤 첫 화면
