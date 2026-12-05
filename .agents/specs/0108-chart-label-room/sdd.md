# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- 공통 그래프 컴포넌트의 SVG 그림판 위아래에 글자 자리 추가

## 파일 계획
- apps/web/src/shared/year-chart.tsx
- .agents/specs/0108-chart-label-room/**

## 위험
- overflow-visible 설정 때문에 칸 밖 겹침이 눈에 띄지 않음

## 검증 계획
- 화면에서 글자 위치 확인
- bash .agents/checks.sh

## 계획과 달라진 점
- 기록 없음
