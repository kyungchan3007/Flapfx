# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 요일 막대(`.af-row .fill`) · 비행기(`.af-pass .fly svg`) · 범위 카드(transition-[left])를 transform 으로
- 홈 도착지 카드 · 최근 통화 칩 줄은 스크립트가 늦어도 일정 시간 뒤 숨김 해제

## 파일 계획
- apps/web/src/features/travel-price/components/airfare-calendar.css
- apps/web/src/features/currencies/components/range-card.tsx
- packages/ui/src/** (움직임 부품 · count-up · fade-up · hooks)
- apps/web/src/features/{home,currencies,travel-price,import-calc,about}/** (등장 · 숫자를 쓰는 곳이 바뀌어야 하면)
- apps/web/src/app/globals.css
- apps/web/e2e/** · **/*.test.ts(x) · .agents/e2e-map.json (test)
- .agents/specs/0281-motion-light/** · .agents/orchestration/TASKS.md

## 위험
- transform 으로 바꾸며 최종 위치 · 길이가 미세하게 달라질 가능성
- 값을 고정한 @design 테스트가 깨져 미뤄 둔 목록에 쌓일 가능성

## 검증 계획
- 새 e2e motion-light: 범위 카드 최종 위치 = 값 · 움직임 줄이기면 바로 최종 · 요일 막대 보이는 길이 = 값 · 비행기 오른쪽 끝 · 스크립트를 못 받아도 홈 도착지 카드 5초 뒤 보임 · JavaScript 꺼도 보임
- airfare-calendar 막대 길이 검사를 보이는 길이 기준으로 조정

## 계획과 달라진 점
- 기록 없음
