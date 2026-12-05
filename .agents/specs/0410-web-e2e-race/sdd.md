# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- flights-chart: 서버 첫 그림이 이미 data-state=done 이라 하이드레이션 전에 대기가 통과 · 하이드레이션 뒤 다시 재생을 숨음으로 오판 → 하이드레이션 뒤 검사
- prices-route: 목록 줄 확인과 값 읽기를 따로 해 그 사이 배치가 바뀌면 다른 글을 읽음 → 한 번에 읽도록
- 근거: 첫 통과 실행과 develop 끝 사이 소스 변경 없음

## 파일 계획
- apps/web/e2e/{flights-chart,prices-route}.spec.ts
- .agents/specs/0410-web-e2e-race/** · .agents/orchestration/TASKS.md

## 위험
- 기록 없음

## 검증 계획
- CPU 8배 느리게 재현(고치기 전 6/6 · 고친 뒤 0/6)
- PR CI gate

## 계획과 달라진 점
- 기록 없음
