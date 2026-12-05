# PRD: 무엇을 · 왜

## 문제
- 사이트가 깨지는 사고 때 방문자에게 보여 줄 점검 화면이 없음

## 목표
- 사이트 빌드 · 데이터 · D1 · API 와 따로 서는 점검 화면 묶음(HTML 한 장 + 작은 Worker)
- 모든 경로(/robots.txt 포함)에 503 · Retry-After: 3600 · Cache-Control: no-store 로 점검 HTML 응답
- 명령 하나로 켜기(maintenance:on) · 직전 버전으로 끄기(maintenance:off) · 사용 문서

## 비목표
- 지금 운영에 실제로 켜기
- 다시 열리는 시각 표시(사용자 결정: 불필요)
- GitHub Actions 수동 실행 워크플로 구현(보호 파일이라 초안만)

## 애매한 곳
- 점검 문구: 사용자 결정으로 확정 시안 문구 사용, 둘째 문장은 늘 새 줄에서 시작

## 완료 기준
- [ ] bash .agents/checks.sh PASS
- [ ] 아무 경로나 503 · Retry-After · no-store · 점검 HTML
- [ ] 점검 화면 320~1600px · 넓은 글꼴 넘침 없음 · 둘째 문장 새 줄
- [ ] 켜기 · 끄기를 운영이 아닌 시험 Worker 에서 한 번 확인
