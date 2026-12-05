# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- Stop 훅 `korean-gate.mjs`: 이번 턴 대화 기록을 읽어 판정 · 영어 위주면 exit 2
- `stop_hook_active` 면 통과
- `.claude/settings.json` 에 훅 등록

## 파일 계획
- .agents/scripts/korean-gate.mjs
- .agents/scripts/harness.test.mjs
- .claude/settings.json

## 위험
- 보호 파일 변경 (사용자 결정으로 승인)
- 오판 시 한국어 답도 막힘 → 실제 기록으로 기준 조정

## 검증 계획
- 실제 대화 기록 150개 글로 측정
- 하네스 테스트 (새 2개)
- 영어 턴 기록으로 훅 실행 → exit 2 · 돌려보낸 뒤 exit 0
- `bash .agents/checks.sh` · CI

## 계획과 달라진 점
- 기록 없음
