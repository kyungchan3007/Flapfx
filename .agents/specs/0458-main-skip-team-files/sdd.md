# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 세 테스트 파일에서 팀 파일 존재 여부를 확인해 없으면 해당 검사 건너뜀

## 파일 계획
- .agents/scripts/dup-report.test.mjs
- .agents/scripts/precommit-scan.test.mjs
- .agents/scripts/structure-rules.test.mjs
- .agents/specs/0458-main-skip-team-files/**

## 위험
- develop 에서 파일이 실수로 빠져도 검사가 조용히 건너뛰어질 가능성

## 검증 계획
- develop 조건 · main 조건 각각 하네스 테스트 실행
- CI gate

## 계획과 달라진 점
- 기록 없음
- 허점: 0451~0453 에서 main 에 없는 파일을 읽는 테스트를 넣을 때 main 조건 확인 누락
