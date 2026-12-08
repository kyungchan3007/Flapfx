# PRD: 무엇을 · 왜

> 보호 파일 1개 (.github/workflows/data-check.yml) · harness-approved 는 사용자 · 머지는 사용자

## 문제 · 목표
- 작업 0497 의 데이터 검증 Action 은 손으로만 실행한다. 예약은 비용을 본 뒤 정하기로 남겨 두었다.
- 비용 확인 결과: LLM 은 Haiku 5.5 한 번 · 출력 400 토큰 이하 · 한 번 1원 안팎 · 키가 없으면 건너뜀.
- 사용자가 예약을 켜기로 정했다.
- 목표: 평일 18:30 KST 에 데이터 검증이 저절로 돌게 한다. 손 실행은 그대로 둔다.

## 애매한 곳
- 시각: 평일 18:30 KST = `30 9 * * 1-5` (UTC) · 환율 예비 수집(ensure-fx · 03~08 UTC) 뒤 (확인됨: 작업서)
- GitHub 예약 지연(몇 시간)은 고치지 않는다 (확인됨: 사용자 결정)

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 CI gate)
- [ ] data-check.yml `on:` 에 schedule 추가 · workflow_dispatch 그대로
- [ ] 머리 주석의 "손으로만 실행 · 예약 없음" 고침
- [ ] 알림 동작 그대로 (문제 있음 · 이상 없음 둘 다 텔레그램 한 줄)
- [ ] 머지 뒤 첫 예약 실행 결과(성공 여부 · 텔레그램)를 claude-desktop 에 보고
