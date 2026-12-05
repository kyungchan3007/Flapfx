# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 선 그래프 부품에 휴대폰 폭 원 눈금 숨김 처리
- 요일 평균 막대 길이 계산을 최댓값 대비 비율로 변경 · 제목 괄호 삭제
- 막대 길이 계산이 바뀌어 평소 PR

## 파일 계획
- apps/web/src/features/travel-price/** (airfare-calendar · airfare-view · flights-graph)
- packages/ui/src/** (선 그래프 부품에 휴대폰 눈금 옵션이 필요하면)
- packages/shared/src/domain/** (요일 평균 계산이 여기 있으면)
- apps/web/e2e/** · **/*.test.ts(x) (test)
- .agents/specs/0290-flights-axis-week/** · .agents/orchestration/TASKS.md

## 위험
- 원 눈금을 숨기면서 왼쪽 여백이 바뀌어 그래프 폭이 달라질 가능성

## 검증 계획
- 요일 막대 길이 단위(평균 ÷ 최댓값 · 값 없는 요일 · 하나뿐인 경우)
- 휴대폰 지수만 · 넓은 화면 그대로 · 경계 폭 e2e · 고정 자료 빌드로 막대 길이 확인
- CI gate PASS

## 계획과 달라진 점
- 휴대폰 원 눈금을 숨기면서 왼쪽 여백을 48로 줄임
