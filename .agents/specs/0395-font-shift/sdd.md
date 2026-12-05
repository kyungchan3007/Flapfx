# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- test 가 390px 에서 글꼴 요청을 막은 상태와 실은 상태를 비교해 높이가 달라지는 요소를 찾음
- 찾으면 builder 가 그 요소 자리를 글꼴과 무관하게 고정(min-height · 줄 수 예약)

## 파일 계획
- builder: apps/web/src/features/home/{hero/hero.css,blackfriday/bf-hero.css,carousel/carousel.css} (찾은 요소에 따라)
- test: 필요하면 apps/web/e2e/home-carousel.spec.ts(글꼴 막은 재현 검사)
- .agents/specs/0395-font-shift/** · .agents/orchestration/TASKS.md

## 위험
- 로컬 재현이 안 되면 원인 확정 없이 테스트만 바뀜
- 높이 측정 중 아래 요소가 밀려 다른 검사(tap-44)도 흔들림

## 검증 계획
- 글꼴 막음 · 늦춤 상태로 tap-44 · home-carousel:502 재현
- develop 머지 뒤 #470 전체 e2e

## 계획과 달라진 점
- 글꼴 가설은 틀림(막거나 늦춰도 로컬 hero 높이 일정): builder 코드 변경 없음, 테스트(tap-44.spec.ts · home-carousel 진단)만 수정
- tap-44 실패 원인: 아래 구역 section.today 가 화면에 들어올 때 높이가 크게 늘어 링크가 밀림 · 테스트는 위치가 멈춘 뒤 재도록 고침, 구역 자리 예약은 새 작업 거리(0398 에서 처리)
- home-carousel:502: 첫 그림에 hero 장 상태가 달랐을 가능성 · 실패 때 첫 프레임 상태를 남기는 진단 추가
