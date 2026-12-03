# Trace — 과정 기록

> 판단과 이유를 작업하면서 남긴다. 나중에 재구성하지 않는다

| 순서 | 단계 | 한 일 | 판단 · 이유 |
| --- | --- | --- | --- |
| 1 | lead | 작업서 · #550 고정 · Full · PR 4개를 한 작업 폴더에 | 같은 설계 · 차례로 머지 |
| 2 | lead | 스토리는 storybook/<층>/stories 아래 | 부품 패키지 package.json 을 건드리지 않아 루트 lockfile 보호 |
| 3 | lead | 색 검사가 지금 stories 를 건너뜀 확인 → PR 1 에서 적용 | 작업서 "스토리에서 색 값 직접 쓰지 않음" |
| 4 | lead | SidePanel 접근성 위반은 규칙 끄기 대신 부품 고침(aside → div) · 훅 ref 타입도 맞춤(단언 없음) | 스토리북이 찾은 실제 위반을 숨기지 않음 |
| 5 | test | PR 1 a08776bc 확인 통과 | 루트 lockfile 0 · node 243 · turbo 18/18 · 스토리 58건 · 가짜 위반 실제 FAIL · 옆 패널 develop 과 같음(태그만) |
| 6 | lead | PR 2 접근성 3건: 어드민 찾기 버튼 이름 · 결과 0건 안내는 부품 고침 · 환율 띠 대비는 그 스토리 color-contrast 하나만 끔(#551 시안 대기) | todo 는 스토리 전체 위반을 경고로 바꿔 범위가 넓음 → 규칙 하나로 좁힘 |
| 7 | test | PR 2 4fbaf937 확인 통과 | node 248 · turbo 18/18 · 스토리 91/91 · lockfile 0 · 테마 사이트와 같음 |
| 8 | lead | PR 3 층 표에 스토리북 테마 파일 더함(test 지적) | 운영 globals.css · 글꼴만 바뀐 PR 에서 운영 스토리 검사가 빠지는 틈 |
| 9 | test | PR 3 137bf230 로컬 통과 | scripts 256 · turbo 18/18 · 39초(ui 19 · web 15 · admin 5) · 폭 적용 · 일부러 위반 해당 폭만 FAIL |
| 10 | lead | PR 4: 팀 틀 옛 문구(fast-forward)도 고침 · geo · data 같은 날 반영 예외 보충 | team.md 와 어긋남 · 반영 절차 문서 맞추기 범위 |
| 11 | test | PR 4 ceff9320 확인 통과 | main 모의(storybook/ 없음): scripts 247 · 0455 9건 건너뜀 · 부품 검증 건너뜀 · no-raw-color 도 건너뛰게 고침 |

## 허점
- PR 1 의 색 전체 검사 · 하네스 스토리북 항목이 storybook/ 없는 main 에서 실패하는 것을 PR 4 에서야 발견 · main 반영 전이라 영향 없음
- 어드민 찾기 버튼 e2e 는 로컬 미실행 · admin push 에서 돎
- 옆 패널 기존 e2e 는 바꾼 spec 이 아니라 로컬 미실행 · main PR CI 에서 돎

