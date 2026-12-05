# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- report.ts 에서 패키지 이름 가져오기 제거: 날짜 모양 검사를 report.ts 안에 두고 상대 경로는 .ts 확장자까지 적음
- apps/web/scripts/indexnow-imports.test.ts 와 같은 방식으로 스크립트 세 개가 가져오는 파일을 따라가며 패키지 이름 가져오기 · 확장자 없는 상대 경로를 찾는 테스트 추가
- 작업 종류 ③ · 패치(버그) · 어드민 · API 만이라 변경 기록 없음

## 파일 계획
- apps/api/src/features/ga4/report.ts (builder)
- apps/api/scripts/*.test.ts 또는 apps/api/src/checks/** 의 새 테스트 (test)
- .agents/specs/0325-ga4-script-import/**
- .agents/orchestration/TASKS.md

## 위험
- 단위 테스트(vitest)만으로는 node 직접 실행 실패를 못 잡음: 0324 에서 이 허점으로 실패가 늦게 드러남

## 검증 계획
- CI 에서 `bash .agents/checks.sh` PASS
- main 반영 뒤 ga4-sync 워크플로 다시 실행 · D1 저장 확인

## 계획과 달라진 점
- 기록 없음
