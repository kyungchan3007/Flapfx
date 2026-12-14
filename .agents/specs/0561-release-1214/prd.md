# PRD: 무엇을 · 왜

> 운영 반영 준비 12-14 · Quick · 보호 파일(잠금 파일 · 사람 승인)

## 문제 · 목표
- 0560(예산별 고정 페이지 · 데이터세트 설명) 변경 기록을 소비해 버전을 올림
- release:cut · main PR 은 claude-desktop 이 함

## 요구
1. @hav/web 1.12.2 → 1.13.0 (minor · 운영 화면 기능 추가)
2. 잠금 파일 버전도 같이

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 CI gate)
- [ ] develop 머지 뒤 release:cut · main PR
