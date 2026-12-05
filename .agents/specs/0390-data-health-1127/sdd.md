# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 수집 결과는 API 응답 · 실행 기록으로 확인
- 자료 검사 통과는 Cloudflare 빌드 기록 또는 CI gate 로그의 '[빌드 자료 검사]' 줄로 확인
- 예약 수집이 빠졌으면 gh workflow run 으로 직접 실행

## 파일 계획
- docs/data-health.md
- .agents/specs/0390-data-health-1127/** · .agents/orchestration/TASKS.md(0390 · 0391 줄)

## 위험
- GitHub 예약 지연으로 확인 시점에 아직 돌지 않았을 가능성

## 검증 계획
- 작업 종류 ①: 새 테스트 없음 · gate 통과

## 계획과 달라진 점
- 기록 없음
