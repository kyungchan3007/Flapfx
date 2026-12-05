# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- checks.sh 에서 보호 파일 검사 결과를 긴 단계 앞에서 확인
- 실패면 build · e2e 를 건너뛰고 짧은 단계 결과만 보여 준 뒤 FAIL

## 파일 계획
- .agents/checks.sh
- .agents/specs/0422-protected-fail-fast/**
- .agents/orchestration/TASKS.md

## 위험
- 라벨을 단 뒤 다시 도는 게이트에서 긴 단계가 실제로 실행되는지 확인 필요
- 보호 파일(checks.sh) 변경이라 사람 승인 필요

## 검증 계획
- 라벨 전 게이트: 긴 단계 건너뜀 · FAIL
- 라벨 뒤 게이트: 전체 단계 실행 · PASS

## 계획과 달라진 점
- 기록 없음
