# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- questions.ts 에 3판 브랜드 질문 추가 (새 id)
- /geo 날짜별 기록에 "질문 판" 칸 추가
- docs/geo-measurement.md 에 3판 이유 기록

## 파일 계획
- apps/api/src/features/geo/** (questions.ts · 테스트)
- apps/web/src/features/geo/** (판 바뀐 날 표시)
- docs/geo-measurement.md
- apps/web/e2e/** (필요할 때)
- .agents/specs/0196-geo-q3/** · .agents/orchestration/TASKS.md

## 위험
- 판이 섞이면 날짜별 비교가 틀어짐: 판 번호로 나눔
- 빌드 · e2e 는 D1 읽기 한도 때문에 로컬에서 돌리지 않음

## 검증 계획
- 단위 테스트 (Quick) · 미리보기에서 /geo 확인

## 계획과 달라진 점
- geo-view.test.ts: "질문 판" 칸이 늘어 기존 기대값 수정
- 게이트 경고는 파일 계획 경로를 정확한 이름으로만 비교해 뜬 것 (실제로는 계획 안 파일)
