# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- sources/imf.ts 의 User-Agent 상수 값만 바꿈 · 머리 주석에 Workers 확인 결과

## 파일 계획
- builder: apps/api/src/features/prices/sources/imf.ts
- test: apps/api/src/features/prices/imf.test.ts (기대값을 새 User-Agent 로)
- lead: .agents/specs/0545-imf-user-agent-url/** · .changeset/imf-user-agent-url.md (@hav/api patch)

## 계획 밖 변경 이유

## 위험
- IMF 규칙이 또 바뀌면 403 · 수집 기록 오류로 드러남 (지어낸 값 없음)

## 검증 계획
- 단위 테스트 · CI gate · 운영 반영 뒤 다시 수집해 /v1/prices/levels 에 대만
