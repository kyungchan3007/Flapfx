# PRD: 무엇을 · 왜

> 운영 반영 준비 12-13 · Quick · 보호 파일(잠금 파일 · 사람 승인)

## 문제 · 목표
- 0552(숫자 굴림 글자 검색 본문 제외) · 0553(홈 첫 화면 제목 한 줄 · 설명 문구) · 0556(숫자 굴림 띠 한 요소) 변경 기록을 소비해 버전을 올림
- release:cut · main PR 은 claude-desktop 이 함

## 요구
1. @hav/web 1.12.1 → 1.12.2 (patch · 사용자 확인)
2. @hav/ui 1.2.0 → 1.2.1 (patch · 사용자 확인)
3. 잠금 파일 버전도 같이

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 CI gate)
- [ ] develop 머지 뒤 claude-desktop 에 알림
