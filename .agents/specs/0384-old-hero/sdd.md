# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- features/home/today/ 는 home.tsx 와 테스트만 사용 · 공유 훅은 shared/trip 에 따로 있어 폴더 통째로 삭제
- 카드 전용 테스트는 지우고, 섞인 테스트는 카드 부분만 빼거나 hero 칩으로 바꿈

## 파일 계획
- builder: apps/web/src/features/home/home.tsx · apps/web/src/features/home/today/** 삭제 · 간격(hero.css · year-bars 쪽 스타일 중 필요한 곳)
- test: apps/web/src/checks/{home-band-trim,home-flap-board,intro-structure,home-redesign}.test.ts · apps/web/src/features/home/destinations/new-home.test.ts · apps/web/e2e/ 의 카드 검사(home-redesign · pass-auto-hide · intro · click-events · home-guide · home-fix-0217 · flap-board · home-design): 카드만 검사하는 것은 지우고, 섞인 것은 카드 부분만 뺌
- .agents/specs/0384-old-hero/** · .agents/orchestration/TASKS.md

## 위험
- main 전 전체 e2e 를 돌리지 않아 다른 홈 spec 실패가 뒤늦게 드러날 가능성
- 지운 카드를 가리키던 이벤트 · 링크가 남음

## 검증 계획
- 바꾼 단위 테스트 · e2e spec 을 test 가 로컬에서 모두 확인 · gate 통과

## 계획과 달라진 점
- e2e country-pick · emphasis · light-only · today-anchor · focus-ring · tap-44 도 같은 이유로 수정(계획 밖)
- flap-board · pass-auto-hide spec 삭제와 .agents/e2e-map.json 연결표 정리
- hero 칩 높이 40px(44 미만) 참고로 기록
