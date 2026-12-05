# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 기존 이슈 16개(#12 ~ #46): `gh issue edit --add-assignee` 로 지정 (코드 변경 아님)
- 이슈 양식 두 개에 `assignees: ["kyungchan3007"]`
- 에이전트가 `gh issue create` 할 때 `--assignee kyungchan3007` (에이전트 메모리)

## 파일 계획
- .github/ISSUE_TEMPLATE/agent-mistake.yml
- .github/ISSUE_TEMPLATE/improvement.yml
- .agents/specs/0084-issue-assignee/**

## 위험
- 기록 없음

## 검증 계획
- 담당자 없는 이슈 목록 0개 확인
- `bash .agents/checks.sh`

## 계획과 달라진 점
- 기록 없음
