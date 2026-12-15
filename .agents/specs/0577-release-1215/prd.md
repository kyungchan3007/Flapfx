# PRD: 무엇을 · 왜

> 운영 반영 준비 12-15 · Quick · 보호 파일(잠금 파일 · 사람 승인)

## 문제 · 목표
- 0572 · 0574 · 0575 · 0576 변경 기록을 소비해 버전을 올림
- release:cut · main PR 은 claude-desktop 이 함

## 요구
1. @hav/web 1.13.0 → 1.14.0 (minor · 계산기 결과 · 업데이트 내역 페이지 추가)
2. 잠금 파일 버전도 같이

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 CI gate)
- [ ] develop 머지 뒤 release:cut · main PR
