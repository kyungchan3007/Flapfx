# Trace: 과정 기록

> 판단과 이유를 작업하면서 남긴다. 나중에 재구성하지 않는다

| 순서 | 단계 | 한 일 | 판단 · 이유 |
| --- | --- | --- | --- |
| 1 | 조사 | admin 과 develop 차이 · gate · 어드민 e2e 의존 확인 | 옛 admin spec-check 가 request.md 요구 → .agents 통째로 가져옴 · develop 의 admin-e2e 는 E2E_APPS=admin |
| 2 | 나눔 | builder: 경로 가져오기 · 지우기 · lock / test: npm ci · 어드민 검사 · e2e · 하네스 | 보호 파일 많음 → 라벨 |
| 3 | 막힘 | 하네스 7건 · shared 테스트 1건이 지운 앱을 참조 | admin 에서만 고치면 develop 과 갈라짐 → develop 에서 0485 · 0486 으로 고치고 다시 가져옴 |

## 허점
- 저장소 안 작업 폴더에서는 지운 파일 문제가 로컬 테스트에 안 드러남
