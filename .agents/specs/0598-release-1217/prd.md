# PRD: 무엇을 · 왜

> 운영 반영 준비 12-17 · Quick · 보호 파일(잠금 파일 · 사람 승인)

## 문제 · 목표
- 0579 ~ 0597 변경 기록 15건을 소비해 버전을 올림
- release:cut · main PR 은 claude-desktop 이 함

## 요구
1. @hav/web 1.14.0 → 1.15.0 (minor · 지표 카드 · 막대 카드 · 계산기 그래프 기능)
2. @hav/api 1.5.0 → 1.6.0 (minor · 환율 기록 주 · 달 묶기)
3. @hav/ui 1.3.0 → 1.4.0 (minor · 공통 그래프 선택지 · 토큰)
4. @hav/shared 1.2.1 → 1.3.0 (minor · 묶는 규칙 · 지표 목록)
5. 잠금 파일 버전도 같이

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 CI gate)
- [ ] develop 머지 뒤 release:cut · main PR
