# 계획

## 무엇을 · 왜
- e2e 여부를 파일 종류가 아니라 "운영 결과물(사이트 빌드 결과 · API Worker 묶음)을 바꿀 수 있는가"로 정한다. 애매하면 e2e 를 돌린다. 워크플로 · 스크립트 줄 · 검사 도구 버전만 바뀐 main 반영이 전체 e2e(약 40분)를 도는 일을 없앤다.
- lockfile 은 버전이 바뀐 패키지마다 끌어온 워크스페이스 직접 의존성을 거슬러 올라가 판정한다(request.md "판정 방법").
- main 반영 고르기 기준을 "운영 코드 · 게이트 · 예약 워크플로(+ 그것이 부르는 스크립트)만 main"으로 team.md 에 맞춘다.
- 작업 종류 ③(동작이 바뀜): 단위 테스트를 새로 쓴다. e2e 없음.

## 나누기 (테스트 먼저 → 구현)
1. test: `.agents/scripts/lockfile-impact.test.mjs`(+ 필요하면 `e2e-needed` 판정 테스트를 harness.test.mjs 에) 먼저 쓰고 FAIL 확인 · 커밋 · 푸시. 경우는 request.md "테스트 (단위)" 일곱 가지 그대로. lockfile 은 작은 가짜 lockfile 로 만든다(#528 의 cross-spawn 두 갈래 모양 포함).
2. builder: 구현
   - `.agents/dep-roles.json`: 빌드 도구(분류 2) · 검사 도구(분류 3) 목록 · 운영 워크스페이스 목록
   - `.agents/scripts/lockfile-impact.mjs`: 기준점과 PR 의 lockfile 비교 → 바뀐 패키지 → 거슬러 오르기 → { needed, reason }
   - `.agents/scripts/e2e-needed.mjs` · `e2e-select.mjs`: `.github/**` 와 package.json `scripts` 만 바뀐 경우 불필요 · 의존성 줄 · lockfile 은 lockfile-impact 로 · 앱 · 패키지 소스는 지금처럼 필요 · `full-e2e` 라벨이면 전체
   - `.agents/checks.sh`: 판정 이유 한 줄을 게이트 로그에 · main 대상 PR 에서 develop 에만 있는 작업 기록(`.agents/specs/NNNN`)을 요구해 spec-check 등이 막히면 main 대상은 그 검사를 건너뜀
   - `.agents/protected.txt`: `.agents/dep-roles.json` 을 보호 목록에 넣음(게이트 판정을 바꾸는 목록이라)
   - 문서: `.agents/orchestration/verdict.md` e2e 판정 줄 · `.agents/orchestration/team.md` main 반영 "1. 고른다" 줄(request.md "main 에 올리는 것 · 올리지 않는 것" 그대로)
3. test: 단위 · 하네스 · typecheck · lint 로컬 확인 후 lead 에게 보고 (끝남 · 58e03bcf)

### 결과물 비교 (12-02 07:37 작업서 추가 · request.md "결과물 비교")
4. test: `.agents/scripts/build-compare.test.mjs` 먼저(FAIL 확인 · 커밋 · 푸시). 경우: 두 결과 같음 → 건너뜀 · 파일 하나 다름 → 전체 · 파일 생김/없어짐 → 전체 · 빌드 실패 → 전체 · 빌드마다 바뀌는 값만 다름 → 건너뜀 · 앱 소스와 의존성이 함께 바뀜 → 비교 없이 전체
5. builder: `.agents/scripts/build-compare.mjs`(두 결과 폴더의 파일 목록 · 해시 비교 · 빌드마다 바뀌는 값 빼기) + `checks.sh`/`e2e-select.mjs` 연결: main 대상 PR 에서 lockfile 판정이 "필요"이고 바뀐 것이 의존성과 e2e 불필요 파일뿐이면, 갈림점 상태와 PR 상태로 사이트(apps/web 정적 결과) · API Worker(apps/api dry-run 묶음)를 빌드해 비교 · 같으면 건너뜀 · 다르거나 실패하면 전체 · full-e2e 라벨이면 비교 없이 전체
6. test: 로컬 확인 + 실제로 #528 전후 상태 빌드 비교를 한 번(같게 나오는지) 보고

## 애매한 곳
- develop 대상 PR 의 build 를 같은 판정으로 건너뛸지는 작업서에 "선택"으로 되어 있다. 이번에는 건너뛰지 않는다(지금 동작 유지 · 애매하면 돌린다는 기준). (가정)
- 머지: 작업서에는 "gate 통과 즉시 develop 머지"로 되어 있으나, 이번 세션의 사용자 지시에 따라 사람이 "머지해" 한 뒤에만 머지한다. (확인됨: 사용자 세션 지시)
- 보호 파일이라 PR 에 사용자가 `harness-approved` 라벨을 단다. lead 는 달지 않는다. (확인됨: 작업서)
- team.md · verdict.md 는 lead 범위 밖이라 이번 작업에서는 builder 가 고친다. (가정)

## 파일 계획
- .agents/dep-roles.json
- .agents/scripts/lockfile-impact.mjs
- .agents/scripts/lockfile-impact.test.mjs
- .agents/scripts/build-compare.mjs
- .agents/scripts/build-compare.test.mjs
- .agents/scripts/e2e-needed.mjs
- .agents/scripts/e2e-select.mjs
- .agents/scripts/harness.test.mjs
- .agents/checks.sh
- .agents/protected.txt
- package.json (test:harness 에 새 테스트 연결 · scripts 한 줄)
- .agents/orchestration/verdict.md
- .agents/orchestration/team.md
- .agents/specs/0425-gate-impact/**
- .agents/orchestration/TASKS.md

## 계획 밖 변경 이유

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 CI gate · harness-approved 라벨 뒤 새로 돈 gate)
- [ ] 사람이 "머지해" 한 뒤 develop 머지 · main 반영은 사용자가 말할 때

## 허점
- 결과물 비교는 가짜 결과 폴더 단위 테스트만으로는 부족했다. 실제 빌드(같은 상태 두 번 · #528 전후)를 대 보니 빌드마다 바뀌는 값이 차례로 드러났다: README 빌드 시각 · 역슬래시 buildId · RSC 줄 번호 · 참조 번호 · 줄 순서 · html push 조각 쪼개짐 · async script 순서 · next-size-adjust 자리. 정규화는 next-size-adjust 한 태그에서 멈추고, 그 밖에 새로 나오는 차이는 e2e 로 둔다.
- 단위 테스트가 비교 함수를 직접 불러 통과해, 게이트가 부르는 compareFromGit 이 정규화 옵션을 넘기지 않는 연결 누락을 놓쳤다. compareFromGit 에 설치 · 빌드 주입 자리를 만들어 게이트 경로 테스트를 더했다.
- 같은 폴더에서 비교용 빌드를 다시 돌리면 turbo 캐시 적중으로 잘못 '같음'이 나올 수 있어 --force 로 빌드한다.

## 이슈
- #535 (PR 본문에 Closes #535)
