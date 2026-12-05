# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 명령 문자열에서 끝 표시가 있는 heredoc 본문만 잘라 낸 뒤 기존 검사 적용

## 파일 계획
- .agents/scripts/outside-guard.mjs
- .agents/scripts/harness.test.mjs
- .agents/specs/0073-guard-heredoc/**

## 위험
- 본문 판정이 틀리면 밖 쓰기를 놓침 → 끝 표시 없는 경우는 전부 검사

## 검증 계획
- 하네스 테스트: 본문 글자 통과 · 첫 줄 밖 경로 차단 · heredoc 뒤 밖 경로 차단
- `ALLOW_PROTECTED=1 bash .agents/checks.sh`

## 계획과 달라진 점
- 기록 없음
