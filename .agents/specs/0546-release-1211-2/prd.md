# PRD: 무엇을 · 왜

> 운영 반영 12-11 (2) · Quick · 보호 파일(잠금 파일 · 사람 승인)

## 문제 · 목표
- 0545(IMF 수집 403 다시 고침)을 운영에 반영 (사용자 결정 12-11)
- 남은 변경 기록 1개를 소비해 API 버전을 올림

## 요구
1. @hav/api 1.3.1 → 1.3.2 (patch · 사용자 확인)
2. 잠금 파일의 api 버전도 같이

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 CI gate)
- [ ] 머지 뒤 release 브랜치 · main PR
