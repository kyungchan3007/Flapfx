# Trace — 과정 기록

> 판단과 이유를 작업하면서 남긴다. 나중에 재구성하지 않는다

| 순서 | 단계 | 한 일 | 판단 · 이유 |
| --- | --- | --- | --- |
| 1 | 계획 | prd · sdd 작성 · 이슈 #724 | 워크플로는 어느 자리 범위에도 없어 sdd 파일 계획으로 builder 에 맡김 · 동작 확인은 test |
| 2 | 계획 | 보호 파일 확인 | .github/workflows/** 보호 → PR 에 사람 승인 필요 · playwright.config.ts 는 보호 아님 |
| 3 | 확인 ① | develop PR 실행(#725 · 0528) · main PR 실행(release/20261209 · 확인용 PR) · main push 실행의 job 목록을 이전 실행과 비교 | develop PR: build-e2e · harness · lint · prep · storybook · test · typecheck · gate, e2e-shard · e2e-merge 는 건너뜀(0528 과 같음) · #725 는 같은 커밋 재사용 목록(typecheck · lint · harness · test)이라 일부가 건너뜀 · main PR: 위에 e2e-shard 4 · e2e-merge 더해 돎(release/20261209 와 같음) · main push: gate · harness · lint · prep · test · typecheck(이전 main push 와 같음) · develop push 는 develop-e2e.yml 에 단계만 더해 job 목록 식 변화 없음(식 비교) |
| 4 | 확인 ② | #725 에 종류 라벨을 달 때 생긴 실행 · 이어 harness-approved 를 달 때 생긴 실행 | 종류 라벨 실행은 job 모두 건너뜀 · 같은 때 열린 실행은 취소되지 않고 이어 돎 · harness-approved 실행은 정상으로 돎 |
| 5 | 확인 ③ | 확인용 PR #726 에 빈 커밋 둘을 연달아 푸시 | 앞 실행(ec98d8e1)의 e2e-shard 4 · e2e-merge · build-e2e · test · harness 가 cancelled · e2e-merge 는 돌지 않음 · 새 실행(56fb702a)만 끝까지 돎 · 첫째 푸시의 실행은 대기 중 새 푸시에 밀려 목록에 안 남음(GitHub 가 대기 하나만 남김) |
| 6 | 확인 ④ | 확인용 PR #726(base main · e2e 하나를 일부러 실패) | HTML 리포트는 e2e-merge 에만 있어 main 대상 PR · main push 에서만 생김(develop 대상 PR 은 build-e2e 가 고른 spec 만 돌려 안 생김) · 실패 때 e2e-html-report artifact 올라감 · 안에 index.html 과 재시도 trace zip 2개(넓은 화면 · 휴대폰) · 확인 뒤 #726 닫고 브랜치 삭제 |
| 7 | 확인 한계 | develop-e2e 실패 텔레그램의 리포트 주소 | develop push 실패가 있어야 확인되는 경로라 돌리지 않음 · 식과 단계 이름만 읽음 |

## 허점
<!-- 이번 작업에서 드러난 실수·구멍. 같은 허점이 두 번 나오면 하네스(검사·훅·린트)로 막는다 -->
