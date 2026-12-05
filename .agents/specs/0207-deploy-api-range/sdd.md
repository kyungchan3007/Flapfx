# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 직전 main = 같은 검사 워크플로가 main push 로 돈 기록 중 이번 커밋 바로 앞의 headSha (gh run list · 읽기 권한)
- checkout 은 fetch-depth 0
- 사용자 결정: 수정 진행

## 파일 계획
- .github/workflows/deploy-api.yml (보호 파일: 사람이 harness-approved 라벨)
- .agents/specs/0207-deploy-api-range/**

## 위험
- .github/workflows/deploy-api.yml 은 보호 파일: 사람 승인 라벨 필요
- 기준 찾기가 실패하면 불필요한 배포가 생길 수 있음 (의도된 안전 쪽)

## 검증 계획
- 로컬에서 비교 스크립트를 실제 머지 범위로 실행
- 머지 뒤 배포 실행 확인

## 계획과 달라진 점
- 기록 없음
