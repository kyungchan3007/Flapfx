# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- checks.yml 의 main 푸시 경로에서 푸시 커밋을 머지한 PR 조회
- 그 PR 에 harness-approved 라벨이 있으면 ALLOW_PROTECTED=1 로 게이트 실행
- 조회 결과가 없으면 지금 규칙 그대로

## 파일 계획
- .github/workflows/checks.yml
- .agents/specs/0435-main-push-approval/**

## 위험
- 토큰 권한 부족 시 라벨 조회 실패 · 승인 누락으로 계속 FAIL
- 보호 파일(워크플로) 변경이라 사람 승인 필요

## 검증 계획
- PR CI gate (harness-approved)
- main 반영 뒤 main 푸시 gate 결과와 API 배포 실행 확인

## 계획과 달라진 점
- 기록 없음
