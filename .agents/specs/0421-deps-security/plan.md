# 계획

## 무엇을 · 왜
- Dependabot 이 main 으로 연 보안 PR #523(cross-spawn 7.0.6 → 7.1.2 · 심각) · #524(minimatch 11.0.5 → 11.0.10 · 높음)의 lockfile 수정을 develop 으로 옮긴다.
- 사용자 결정(이슈 #522): Dependabot 은 경고만 · 수정은 develop 으로 · main 에 직접 머지하지 않음(develop 과 소스가 갈라지지 않게). #523 · #524 는 닫는다.
- 두 Dependabot 커밋(dc222bc4 · a617e42f)을 그대로 가져온다. 바뀌는 것은 package-lock.json 뿐이다.

## 애매한 곳
- 없음 (확인됨: 사용자 "응 진행하고")

## 파일 계획
- package-lock.json
- .agents/specs/0421-deps-security/**
- .agents/orchestration/TASKS.md

## 계획 밖 변경 이유
- 없음

## 완료 기준
- [ ] 사용자가 harness-approved 라벨을 단 뒤 PR CI gate 통과(develop 대상 · e2e 없음)
- [ ] develop 머지 · main 은 평소 운영 반영 때

## 허점
- Dependabot 보안 업데이트 PR 은 기본 브랜치(main)로만 열린다. 저장소 설정에서 자동 보안 PR 을 끄지 않으면 같은 PR 이 main 으로 다시 열린다.
