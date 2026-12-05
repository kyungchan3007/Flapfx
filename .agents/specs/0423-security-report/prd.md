# PRD: 무엇을 · 왜

## 문제
- 매일 05:30 보안 점검(npm audit → 이슈 열고 닫기)이 Dependabot 경고를 보지 않고 회차 기록이 흩어짐 (이슈 #522)
- 검사할 때마다 리포트가 한곳에 남아야 사람이 확인하고 팀에 넘길 수 있음

## 목표
- 매일 한국 07:00 보안 리포트로 교체 · 05:30 예약 삭제
- main 기준으로 Dependabot 열린 경고 + npm audit(lockfile 만) 읽기
- 라벨 security-report 리포트 이슈 하나(없으면 생성 · 고정 · 닫지 않음 · 담당자 kyungchan3007)에 회차마다 댓글
  - 이상 없음 / 고칠 것 있음(심각도별 표 · 새 경고 여부 · 담당자 호출)
  - 새 경고: 직전 회차 댓글에 없던 경고 번호
  - 경고 읽기 실패는 HTTP 코드로 적고 계속 · 숫자 지어내지 않음
- 텔레그램 매 회차 요약 + 댓글 링크 · 실패해도 댓글은 남김

## 비목표
- PR · main 게이트에 보안 검사 추가
- Dependabot 자동 PR · dependabot.yml (사용자 결정: 자동 보안 PR 끔 · 수정은 develop 으로)
- 자동 수정 (사용자 확인 뒤 별도 작업)
- 기능 버그 감시
- 옛 security-audit 라벨 이슈 정리

## 애매한 곳
- 머지 시점: 사용자 결정에 따라 사람 승인 뒤에만 머지
- 예약 · 손 실행은 main 에 있어야 돎 · main 반영은 사용자 지시 때 (확인됨)
- 기본 토큰은 경고 API 가 403 · 사용자가 넣은 읽기 전용 Secret DEPENDABOT_ALERTS_TOKEN 사용 (확인됨: 시험 PR 에서 200)

## 완료 기준
- [ ] bash .agents/checks.sh PASS (harness-approved 라벨 뒤 새로 돈 gate)
- [ ] 사람 승인 뒤 develop 머지
- [ ] main 반영 뒤 손 실행으로 댓글 · 텔레그램 도착 확인 (이 PR 범위 밖)
