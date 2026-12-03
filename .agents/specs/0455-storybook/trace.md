# Trace — 과정 기록

> 판단과 이유를 작업하면서 남긴다. 나중에 재구성하지 않는다

| 순서 | 단계 | 한 일 | 판단 · 이유 |
| --- | --- | --- | --- |
| 1 | lead | 작업서 · #550 고정 · Full · PR 4개를 한 작업 폴더에 | 같은 설계 · 차례로 머지 |
| 2 | lead | 스토리는 storybook/<층>/stories 아래 | 부품 패키지 package.json 을 건드리지 않아 루트 lockfile 보호 |
| 3 | lead | 색 검사가 지금 stories 를 건너뜀 확인 → PR 1 에서 적용 | 작업서 "스토리에서 색 값 직접 쓰지 않음" |
| 4 | lead | SidePanel 접근성 위반은 규칙 끄기 대신 부품 고침(aside → div) · 훅 ref 타입도 맞춤(단언 없음) | 스토리북이 찾은 실제 위반을 숨기지 않음 |
| 5 | test | PR 1 a08776bc 확인 통과 | 루트 lockfile 0 · node 243 · turbo 18/18 · 스토리 58건 · 가짜 위반 실제 FAIL · 옆 패널 develop 과 같음(태그만) |

## 허점
- 옆 패널 기존 e2e 는 바꾼 spec 이 아니라 로컬 미실행 · main PR CI 에서 돎

