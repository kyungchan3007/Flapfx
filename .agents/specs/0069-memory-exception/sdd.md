# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- outside-guard 의 허용 경로에 이 저장소의 기억 폴더 추가
- 경로 정규화 뒤 판정해 `..` 우회 차단

## 파일 계획
- .agents/scripts/outside-guard.mjs
- .agents/scripts/harness.test.mjs
- .agents/specs/0069-memory-exception/**

## 위험
- 예외가 넓으면 밖 쓰기 차단이 약해짐 → 정확한 폴더 하나만

## 검증 계획
- 하네스 테스트: 기억 폴더 허용 · 다른 프로젝트 · 상위 · `..` 차단
- Write 로 실제 기억 파일 저장
- `ALLOW_PROTECTED=1 bash .agents/checks.sh`

## 계획과 달라진 점
- heredoc 본문 오판도 고치려 했으나 자동 모드 안전 검사가 막아 사용자 승인 뒤 별도 작업으로 넘김
