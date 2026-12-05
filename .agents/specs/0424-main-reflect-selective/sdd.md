# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- team.md 의 main 반영 절을 골라 올리기 절차로 교체 · 어드민 절차 따로 적음
- verdict.md · .changeset/README.md 의 develop → main 전제 표현 수정

## 파일 계획
- .agents/orchestration/team.md
- .agents/orchestration/verdict.md
- .changeset/README.md
- .agents/specs/0424-main-reflect-selective/**
- .agents/orchestration/TASKS.md

## 위험
- cherry-pick 으로 커밋 번호가 바뀌어 git log origin/main..origin/develop 에 나간 변경도 계속 보임 · 나간 것은 main 대상 PR 기록으로 확인
- 디자인 PR 판정 · 하루 마무리 표현이 develop → main PR 을 전제로 쓰였을 수 있음

## 검증 계획
- PR CI gate
- 첫 골라 올리기 PR 의 판정 확인

## 계획과 달라진 점
- 기록 없음
- 이후 main 푸시 gate 비교 기준 문제가 드러나 작업 0434 · 0435 로 이어짐
