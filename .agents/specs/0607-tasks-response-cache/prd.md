# PRD: 무엇을 · 왜

> 이슈 #857 (일일 기록 #851 하위)

## 문제 · 목표
- 문제: 작업 목록 API(`GET /v1/tasks` · 옛 주소 `/tasks`)는 부를 때마다 `github_items` · `task_snags` · `team_snapshots` 세 표를 조건 없이 통째로 읽음
  - 지금 반복을 줄이는 장치는 응답 머리 `cache-control: max-age=60` 과 어드민 BFF 60초 캐시뿐 · 둘 다 D1 앞이 아니라서 캐시를 거치지 않는 호출은 그대로 세 표를 읽음
  - 세 표는 기록이 쌓일수록 커짐 · 하루 읽기 한도(500만 행)를 갉아먹는 반복 읽기
- 목표: 다른 읽기 API 처럼 공통 응답 캐시(api_cache)를 써서, 한 구간 안에서는 세 표를 한 번만 읽음
- 목표: 새 자료가 들어오면(동기화 · 막힘 기록) 작업 목록 캐시만 바로 비워 화면이 늦게 바뀌지 않게 · 환율 · 신호 등 다른 캐시는 건드리지 않음

## 바꾸지 않는 것
- 응답 모양 · 값 · 경로 · `cache-control: public, max-age=60` (캐시에서 답할 때도 같은 머리)
- 보호 파일(`.github/workflows/**`) · 동기화 워크플로 단계

## 애매한 곳
- 캐시 구간 길이 → 5분 (가정 · 근거는 sdd)
- `@hav/api` 변경 등급 → 사용자 확인 필요 (claude-desktop 큐로 물음 · 동작 같고 내부 개선이라 patch 예상)
- 운영 api_cache 키 모양이 코드에서 읽은 `버전|구간|경로?쿼리` 와 같은지 → 머지 전 data 자리가 운영 D1 읽기로 확인

## 완료 기준
- [ ] 같은 구간 안에서 두 번 부르면 두 번째는 `x-cache: hit` · 세 표를 다시 읽지 않음
- [ ] 캐시에서 답한 응답에도 `cache-control: public, max-age=60`
- [ ] 동기화 SQL(작업 · 팀 스냅숏 둘 다) 실행 뒤 작업 목록 키(`/v1/tasks` · `/tasks`)만 지워지고 다른 키는 남음
- [ ] 막힘 · 실패 기록(task_snags 가 바뀌는 활동 기록) 뒤 작업 목록 키만 지워짐 · 지우기가 실패해도 기록은 성공
- [ ] 기존 tasks · team-snapshot · write-less · cache · activity 테스트 통과
- [ ] data 자리가 운영 D1 api_cache 키로 지우는 조건이 작업 목록 키만 고르는지 확인 (읽기만)
- [ ] PR 최신 커밋 CI gate COMPLETED + SUCCESS
