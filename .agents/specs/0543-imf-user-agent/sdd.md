# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- sources/imf.ts 의 fetcher 호출에 `{ headers: { "User-Agent": "flapfx-collector" } }`
- 머리글 값은 상수 하나 · 파일 머리 주석을 "User-Agent 빈 값 · 브라우저 값은 403 · 짧은 수집기 이름은 통과" 로

## 파일 계획
- builder: apps/api/src/features/prices/sources/imf.ts
- test: apps/api/src/features/prices/imf.test.ts (첫 테스트 "User-Agent 를 붙이지 않음" → "짧은 User-Agent 를 붙임" 으로 뒤집음)
- lead: .agents/specs/0543-imf-user-agent/** · .changeset/imf-user-agent.md (@hav/api patch · 등급 사용자 확인)

## 계획 밖 변경 이유

## 위험
- IMF 가 User-Agent 규칙을 또 바꾸면 다시 403 · fetch_runs 오류로 드러남 (지어낸 값 없음)

## 검증 계획
- 단위 테스트 · CI gate
