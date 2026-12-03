# Trace — 과정 기록

> 판단과 이유를 작업하면서 남긴다. 나중에 재구성하지 않는다

| 순서 | 단계 | 한 일 | 판단 · 이유 |
| --- | --- | --- | --- |

## 허점
<!-- 이번 작업에서 드러난 실수·구멍. 같은 허점이 두 번 나오면 하네스(검사·훅·린트)로 막는다 -->
| 1 | 시작 | 큐 qitem-20261203074523 잡음 · Full · PR 두 개로 나눔 | /flights 칩이 받은 자료로 그려져 8곳 추가 = 운영 화면 변경 → 작업서 지시대로 claude-desktop 확인 전 PR 2 보류 |
| 2 | 구현 | builder 4b3adf91 · b4b818ee 푸시 | 공용 부품은 옵션 · 빈 번호 처리만 · 기본 hero 그대로 |
| 3 | 확인 | test d57ec990: typecheck · 단위 1139 · ui 323 · build · home-sea 76 PASS · 높이 같음 · axe 0 · 키보드 0 | 320 입력칸 placeholder 잘림 · 네 칸 빠듯 → 사용자 확인 항목 |
| 4 | PR | PR 1 열기(base develop) | PR 2 는 /flights 칩 시안 대기 |
| 5 | PR 2 시작 | 사용자 결정 B 더보기 · 브랜치 task/0437-flights-chips(PR 1 위) · 판 안 도시 고름 표시는 lead 결정(단추 앞 눌린 칩) | 한 번에 PR 하나: #560 머지 뒤 PR 2 열기 |
| 6 | PR 2 구현 | builder ea345f6c(커밋 6개) · 계약 안 바꿈 | 가정 넷 받음 · test 확인으로 |
| 7 | PR 2 확인 | test 280ae6ae: typecheck · 단위 api 549 · web 1150 · ui 323 · 빌드 · flights-chips 20 PASS · 320~1600 한 줄 · axe 새 위반 0 | PR 은 #560 머지 뒤(한 번에 하나) |
