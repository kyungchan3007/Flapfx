# PRD: 무엇을 · 왜

## 문제 · 목표
- 팀에 독립 리뷰가 없음: 다섯 자리가 모두 Claude 라 같은 눈으로 봄
- 목표: Codex 리뷰 자리(review)를 hav 에 더해, lead 가 PR 을 연 직후 한 번 독립 리뷰를 받음
- 본보기: tkt 팀의 리뷰 자리(dev-review@tkt) 설정
- 리뷰는 gate 와 동시에 돌아 기다리는 시간을 늘리지 않음

## 애매한 곳
- MCP 대신 자리로 붙임 (확인됨: 사용자 결정 12-07 · Codex CLI 에 MCP 서버 모드 없음)
- 모델 gpt-5.6-sol · 샌드박스 read-only · 승인 never (확인됨: tkt 와 같음)
- 회신 방식: rig send dev-lead@hav · 읽기 전용 샌드박스에서 막히면 화면에 남기고 lead 가 rig capture 로 읽음 (가정: 첫 리뷰로 확인)
- 자리 이름: rev-review@hav (pod rev) (확인됨: 데스크탑이 rig expand 로 띄움 12-07)
- 리뷰 건너뜀: 문구만 바꾼 PR · geo · data 그날 자료 PR · main 반영 PR (확인됨: 작업서)
- 30분 안에 리뷰가 없으면 gate 만으로 머지하고 PR 댓글에 그 사실 (확인됨: 작업서)

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 gate)
- [ ] rig ps --nodes 에 rev-review@hav (codex) 가 run · 다른 다섯 자리는 다시 띄우지 않음
- [ ] 열린 PR 하나로 리뷰 한 번 받음 · 지적마다 등급 · `파일:줄` 근거 · 지적 없으면 "지적 없음" 한 줄
- [ ] team.md 에 review 절 · lead 흐름의 리뷰 단계 · 머지 조건(gate 통과 + 꼭 고침 0건)
- [ ] .tmp/token-per-pr.sh 에 review 줄 (로컬 · Codex 토큰)
