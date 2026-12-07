# PRD: 무엇을 · 왜

## 문제 · 목표
- 저장소는 공개 포트폴리오 · git 에는 사이트 · 어드민 · 게이트에 필요한 것만 올림
- 팀 안 전달 메모 · 마케팅 초안 · 작업표 · 팀 자리 설정이 develop 에 올라가 있음
- 목표: 그 파일들의 git 추적만 끊고(`git rm --cached` + `.gitignore`) 로컬 파일은 그대로 둠

## 뺄 것
- docs/marketing/ 전체
- .agents/specs/*/handoff*.md · .agents/orchestration/handoff.md
- .agents/specs/*/request.md (템플릿 둘은 남김)
- .agents/specs/*/plan.md
- .agents/specs/*/ 의 task.md · compare.md · design-plan.md · figma-spec.md · search-evidence.md
- rigs/ 전체

## 남길 것
- .agents/specs/*/ 의 prd.md · sdd.md · trace.md · .agents/specs/_template*
- .agents/orchestration/ 의 README · team · verdict · roles · patterns
- docs/domain/ · docs/architecture.md · docs/images/

## 애매한 곳
- scope-check 가 plan.md 를 읽는 길은 빼고 sdd.md 만 읽음 (확인됨: 작업서)
- 하네스 테스트가 rigs/ 를 실제로 읽는 두 곳은 team.md 만 보거나 파일이 없으면 건너뜀 (가정)
- git 역사는 다시 쓰지 않음 (확인됨: 작업서)
- 팀 규칙 한 줄: 커밋은 단계마다 · PR 은 작업 끝에 한 번 · 중간 미리보기는 브랜치 푸시 (확인됨: 작업서)

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 gate · spec-check · scope-check · harness 테스트)
- [ ] git ls-files 에 "뺄 것" 경로 0건
- [ ] 메인 폴더 로컬 파일은 그대로 (pull 뒤에도)
- [ ] .gitignore 로 새로 생겨도 올라가지 않음
- [ ] team.md 에 팀 규칙 한 줄
