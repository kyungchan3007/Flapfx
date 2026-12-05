# PRD: 무엇을 · 왜

## 문제
- Dependabot 이 main 대상으로 보안 PR 두 개를 엶
  - #523: cross-spawn 7.0.6 → 7.1.2 (심각)
  - #524: minimatch 11.0.5 → 11.0.10 (높음)
- main 에 바로 머지하면 develop 과 소스가 갈라짐

## 목표
- 두 lockfile 수정을 develop 으로 옮김
- #523 · #524 닫기
- 결과 보고는 이슈 #522 댓글 하나로

## 비목표
- main 직접 머지
- package-lock.json 외 변경

## 애매한 곳
- 없음 (사용자 결정: Dependabot 은 경고만 · 수정은 develop 으로 · Dependabot PR 닫음)

## 완료 기준
- [ ] harness-approved 라벨 뒤 PR CI gate 통과 (develop 대상 · e2e 없음)
- [ ] develop 머지 · main 은 평소 운영 반영 때
