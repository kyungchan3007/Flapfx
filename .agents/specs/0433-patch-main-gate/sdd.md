# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- test: currency-fixes 테스트가 "n% 차이" 와 "같은 값입니다" 둘 다 받게 수정 · 표시 버그마다 단위 테스트 하나
- builder: "39.0원" 출처를 찾아 공용 표시 함수에서 끝자리 0 제거
- builder: 막대 percent 가 NaN 으로 읽히는 원인 확인 뒤 원인 쪽 수정
- 두 담당 파일이 겹치지 않아 동시 진행

## 파일 계획
- apps/web/e2e/{currency-fixes,rate-decimals,motion-light}.spec.ts
- packages/shared/src/utils/format.ts (wonText · 바닥 환율 띠 · 홈 · 인트로 공용)
- apps/web/src/features/home/common/destinations.ts (rateDigits 를 글과 맞춤)
- apps/web/src/features/flights/calendar/airfare-view.ts (weekBars percent)
- 새 단위 테스트 파일
- .agents/specs/0433-patch-main-gate/** · .agents/orchestration/TASKS.md

## 위험
- 공용 함수 수정이 바닥 환율 띠 등 다른 화면 글도 바꿈 ("39원")
- 바꾸지 않은 spec 은 로컬 e2e 가 막혀 main gate 에서만 확인 가능

## 검증 계획
- 고친 spec 3개 + 새 단위 테스트만 로컬
- PR CI gate · #553 main gate

## 계획과 달라진 점
- 소수 규칙 원인: wonText 가 100 미만을 toFixed(1) 로 써서 끝자리 0 이 남음 · 공용 함수까지 0287 규칙이 닿지 않았음
- 막대 원인: (100*v)/hi 부동소수 오차로 100 에서 미세하게 벗어나 transform 에 지수 표기 · 재현 값을 단위 테스트로 확인
- rate-decimals · motion-light spec 은 바꾸지 않아 로컬 실행이 막힘 · #553 main gate 에서 확인
