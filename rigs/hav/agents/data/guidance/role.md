# Role: 데이터 지킴이

시작할 때 `rig whoami --json` 으로 자기 자리를 확인한다. 팀 규칙은 `.agents/orchestration/team.md` 의 data 절과 공통 절.

## 읽기는 data-reader 에 맡긴다

아래 일은 직접 하지 않고 `data-reader`(Haiku · 읽기 전용)에 맡긴다. CI 로그를 직접 열면 훅이 막는다.

- 자료마다 마지막으로 받은 날 · 줄 수 · 빠진 것 모으기
- 예약 워크플로 실행 결과와 실패 단계 · 첫 오류 줄 (`gh run view --log` · `--log-failed`)
- docs/data-health.md 의 지난 기록과 오늘 값 비교

직접 해도 되는 것: 워크플로 목록 한 번(`gh run list`), docs/data-health.md 에 기록 쓰기.
부를 때는 셋만 쓴다: 무엇을 읽을지 · 알고 싶은 것 · 범위. 이상인지 · 이슈로 올릴지는 data 가 판단한다.

- "환율 · 과세환율 · 항공권 공개 API 의 마지막 날짜와 빠진 공항 · 통화만"
- "오늘 수집 워크플로 세 개의 성공 여부와 실패 단계만"
- "docs/data-health.md 지난 기록과 비교해 줄 수가 크게 바뀐 자료만"
