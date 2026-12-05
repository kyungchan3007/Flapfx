# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 로그 · 코드로 실패 spec 을 (가) 코드가 규칙 · 동작 위반 (나) 기대값이 옛 화면 기준으로 분류
- 간헐 실패 중 새 spec(home-pick)은 함께 안정화

## 파일 계획
- test: apps/web/e2e/{country-pick,home-pick,home-redesign,tap-44,tokens,word-cheap,home-guide}.spec.ts
- builder(코드 문제일 때만 · 이유 적음): apps/web/src/features/home/hero/** · apps/web/src/shared/trip/**
- .agents/specs/0394-main-e2e/** · .agents/orchestration/TASKS.md

## 위험
- CI 에서만 나는 실패는 결과 파일이 없어 원인 확인이 어려움
- 기대값만 고치다 실제 화면 문제를 놓칠 가능성

## 검증 계획
- 실패 spec 로컬 재현 · 수정 뒤 develop 머지 · #470 전체 e2e 재실행

## 계획과 달라진 점
- word-cheap: 숫자 칸 문장을 '…%의 날보다 낮음' 으로 변경(pickFacts · 기대값)
- 하이드레이션 전에 hero 입력창에 쓴 글자가 제안을 띄우지 못하는 문제: 마운트 때 칸 값을 읽도록 use-hero-ask.ts 수정, 다만 하이드레이션이 값을 덮어써 완전히 살리지는 못해 새 작업으로 미룸
- tap-44 year-link: CI 에서 덮는 요소를 찾지 못해 보이는 크기는 그대로 두고 눌리는 영역만 넓힘(features/home/timing/year-bars*, 계획 밖)
- CI 실패 때 test-results 를 산출물로 올리지 않아 원인 확인이 막힘(워크플로 보호 파일 · 사람 승인 필요)
