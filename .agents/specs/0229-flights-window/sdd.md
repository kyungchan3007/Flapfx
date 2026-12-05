# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 페이지가 이미 받는 국제항공료 자료로 계산 · 공용 `@hav/shared/travel` 의 monthlyAverages 사용 (features 끼리 직접 import 금지)
- 창밖 장면은 시안 캔버스 그림을 옮긴 장면 파일 · 상태는 훅
- 서버 그림부터 닫힌 덮개는 globals.css 의 조건부 CSS
- 구현은 builder · 테스트는 test

## 파일 계획
- apps/web/src/features/travel-price/components/flights-page.tsx (구역 끼워 넣기)
- apps/web/src/features/travel-price/components/window-months*.tsx (새) · 그림 부품(새)
- apps/web/src/features/travel-price/lib/window-months.ts (새 · 계절 · 지수 계산) · hooks(새)
- 기존 계산 재사용: apps/web/src/features/home/lib/travel-timing.ts (monthlyAverages): 옮기지 않고 가져다 씀
- 테스트(test): apps/web/src/features/travel-price/lib/*.test.ts · apps/web/src/shared/flights-window.test.ts · apps/web/e2e/flights-window.spec.ts
- .agents/specs/0229-flights-window/**

## 위험
- 움직임 줄이기 사용자는 하이드레이션 전 몇 프레임 상태 값이 closed 로 읽힐 수 있음
- 휴대폰 · 사파리 캔버스 성능은 직접 확인 못 함

## 검증 계획
- 단위 · e2e(flights-window) · 미리보기 스크린샷 비교 (test 담당)

## 계획과 달라진 점
- window-scene.ts · use-window-months.ts 새 파일 · globals.css 조건부 CSS
- 홈 travelTiming 대신 공용 monthlyAverages 를 쓰고 싼 달 · 비싼 달 비교 규칙만 같게
- 덮개 열린 위치를 시안 -88% 대신 -96% (e2e 계약)
- 처음 보이는 달을 가장 싼 달로
- 인라인 스크립트는 개발 모드 경고 때문에 뺌 (lead 지시)
