# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 근거는 로컬 문제점 조사 문서의 해당 항목
- 판정 근거: 로그 전체의 ❌ 개수 + 결과 줄 + PR 최신 커밋 CI gate 상태

## 파일 계획
- .agents/specs/0232-gate-verdict/**
- .agents/orchestration/verdict.md: "게이트 판정 규칙" 절 추가
- .agents/orchestration/team.md: lead · test · 공통 줄에서 그 규칙을 가리킴

## 위험
- 문서로만 정해 지키는지는 다음 작업에서 확인 · 두 번 어기면 검사로 막는 작업을 따로 냄 (사람 승인 필요)

## 검증 계획
- 이 작업 자체를 새 규칙으로 판정

## 계획과 달라진 점
- 첫 게이트 실행 때 다른 폴더의 node_modules 를 빌려 써 무관한 typecheck 실패 · npm ci 뒤 ALL PASS (판정 환경이 브랜치와 같아야 한다는 점 기록)
