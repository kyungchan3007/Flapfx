# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- admin 브랜치는 origin/main 에서 만듦(claude-desktop).
- team.md · architecture.md 에 어드민 반영 경로(develop 머지 뒤 develop → admin fast-forward) 기록.

## 파일 계획
- .agents/orchestration/team.md
- docs/architecture.md
- .agents/specs/0368-admin-branch/**

## 위험
- 대시보드 설정 전까지는 다른 브랜치 빌드가 계속 어드민 미리보기 버전을 올림.
- 문서와 실제 설정이 어긋날 수 있음.

## 검증 계획
- bash .agents/checks.sh PASS · 대시보드 설정 뒤 사용자 확인.

## 계획과 달라진 점
- 기록 없음
