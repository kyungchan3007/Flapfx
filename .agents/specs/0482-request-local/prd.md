# PRD: 무엇을 · 왜

> 작업 0482 첫 PR: 규칙 반영 (prd · sdd 필수)

## 문제
- 계획 · 설계가 request.md 에 묶여 있고 prd · sdd 가 없거나 비어 있는 작업이 많음
- Quick 작업은 plan.md 만 남겨 무엇 · 왜 · 어떻게가 흩어짐
- request.md 는 git 에서 빠질 예정이라 git 에 남는 작업 의도가 prd · sdd 뿐

## 목표
- 모든 작업(Quick · Full)에 lead 가 prd · sdd 를 자기 말로 빠짐없이 씀
- AGENTS.md 규칙 2 · 작업 루프 표 · team.md lead 칸이 그 규칙을 설명
- 템플릿 · 새 작업 도구가 Quick 에도 prd · sdd 를 만듦
- 작업 기록 검사가 prd · sdd 없거나 비면 실패 · request.md 는 보지 않음

## 비목표
- request.md 를 git 에서 빼기 · 사용자 말 인용 정리 · 과거 폴더 prd · sdd 보충 (뒤 PR #630)
- 규칙 문서에 request.md 쓰는 법 적기 (사용자 결정: request.md 는 claude-desktop 이 로컬에 씀)

## 애매한 곳
- 템플릿 request.md: 이 PR 에서는 남김 (가정 · 뒤 PR 에서 정리)
- Full 판정 기준: trace.md 유무 (가정 · prd · sdd 유무로 두면 모든 작업이 Full)

## 완료 기준
- [ ] PR 최신 커밋 gate 통과 (harness-approved 라벨 뒤)
- [ ] 새 Quick 작업 폴더에 prd · sdd 생성
- [ ] prd · sdd 없거나 비면 작업 기록 검사 실패 · request.md 없어도 통과
