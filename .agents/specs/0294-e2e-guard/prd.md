# PRD: 무엇을 · 왜

## 문제
- 로컬 e2e 범위 규칙(로컬 전체 e2e · 전체 게이트 금지, e2e-select 목록만)이 문서에만 있어 두 번 위반
- lead 가 test 지시에 spec 을 덧붙여 사실상 전체 실행 · test 가 연결표 전체 실행

## 목표
- 실행 직전에 막는 PreToolUse 훅으로 규칙 강제
- 막음: spec 미지정 전체 실행 · 목록 밖 spec · spec 이름 아닌 걸러내기 인자 · Full 작업의 로컬 checks.sh
- 허용: 목록 안 spec · `--last-failed` · `--list` · 단위 · typecheck · lint · Quick 작업 checks.sh
- 사용자 결정: 훅으로 강제 · claude-desktop 이 직접 작성(팀 전달 없음)

## 비목표
- 프로젝트(넓은 화면 · 휴대폰) 제한(가정)
- 사람이 막힘을 푸는 환경 변수(가정: 에이전트가 같은 길로 빠져나갈 수 있음)

## 애매한 곳
- apps/web/e2e-responsive/** 는 로컬 대상 아님, 목록 밖으로 막힘(가정)
- 훅 자체 고장(예외 · git 실패) 때는 통과
- 보호 파일 변경: 사용자 직접 지시 · harness-approved 라벨은 사용자가 닮

## 완료 기준
- `bash .agents/checks.sh` PASS
- 하네스 테스트에서 막을 것은 막고 허용할 것은 통과
- 머지 뒤 주 작업 폴더를 develop 최신으로 맞춰 훅 활성화
