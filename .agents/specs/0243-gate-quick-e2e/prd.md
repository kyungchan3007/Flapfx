# PRD: 무엇을 · 왜

## 문제
- Quick PR 은 CI 에서 build · e2e 를 건너뜀: 사용자 결정으로 Quick PR 도 e2e 를 돌리기로 함
- 작업 기록 검사가 뒤에 있어 문서가 비어도 긴 단계를 다 돈 뒤 실패 (0241 에서 18분 낭비)
- harness-approved 가 아닌 라벨을 달아도 게이트가 다시 돎 (0234 · 0238 에서 세 번)

## 목표
- CI(PR) 에서 Quick 이어도 build + e2e · 바뀐 파일이 화면 영향 없는 것(`.agents/**` · `docs/**` · `*.md` · `apps/api/data/**`)뿐이면 건너뜀
- 판정은 순수 함수(`.agents/scripts/e2e-needed.mjs`) + 하네스 테스트
- 작업 기록 · 보호 파일 검사를 맨 앞으로 · 실패하면 긴 단계 없이 바로 FAIL
- 라벨 이벤트는 harness-approved 일 때만 게이트 실행

## 비목표
- 로컬 Quick 실행 범위 변경 (typecheck · lint · test 유지)
- main push 이벤트 판정 변경

## 애매한 곳
- `.github/**` 는 화면 영향 없음 목록에 넣지 않음 (가정 · lead · 이 PR 은 그래서 e2e 가 돎)
- push(main) 이벤트는 지금처럼 e2e 없음 (가정)
- 작업 번호: 전달문은 0242 로 불렀으나 흔들리는 e2e 작업이 0242 를 받아 0243 이 됨

## 완료 기준
- PR 최신 커밋 CI gate SUCCESS (사용자 라벨 뒤)
