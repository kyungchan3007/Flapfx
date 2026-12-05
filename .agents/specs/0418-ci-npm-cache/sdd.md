# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- checks.yml 의 setup-node 단계에 npm 캐시 옵션 추가
- 캐시 키는 lock 파일 해시 기준
- 작업 내용을 이슈로 먼저 남기고 진행

## 파일 계획
- .github/workflows/checks.yml
- .agents/specs/0418-ci-npm-cache/**

## 위험
- 보호 파일이라 사용자 라벨 전에는 gate · 머지 불가

## 검증 계획
- 새 테스트 없이 기존 CI gate 로 확인

## 계획과 달라진 점
- 기록 없음
