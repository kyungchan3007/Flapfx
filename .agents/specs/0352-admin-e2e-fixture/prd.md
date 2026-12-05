# PRD: 무엇을 · 왜

## 문제
- #409 전체 e2e 에서 어드민 e2e 여러 곳 실패: basics /geo 제목 · geo-bot-pages 콘솔 오류 · ⌘K · 숫자 단축키 · log-today-gate · GEO 카드.
- 이번 묶음 전(58a3381f)부터 깨져 있었음 · 원인은 0326 이 API 읽기에 어드민 열쇠를 요구해 열쇠 없는 빌드(로컬 · CI)에서 /geo 가 HTTP 401 로 정적 빌드되는 것.

## 목표
- 테스트만 고쳐 main 전체 e2e 통과(운영 어드민은 Worker 가 열쇠를 가져 영향 없음).

## 비목표
- 코드 · 빌드 · 보호 파일 변경(CI 빌드용 고정 자료 API 는 사람 승인 필요).

## 애매한 곳
- 서버가 그린 HTML 검사(admin.spec:127)를 건너뜀으로 두는 것은 검사 약화 · lead 결정 · claude-desktop 에 알림.

## 완료 기준
- [ ] bash .agents/checks.sh PASS
- [ ] main PR 전체 e2e 에서 어드민 실패 통과 또는 이유 적힌 건너뜀
