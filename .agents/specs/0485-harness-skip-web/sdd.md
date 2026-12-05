# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 각 테스트에 node:test 의 skip 조건을 둠: existsSync("apps/web") 가 거짓이면 skip("apps/web 없음 (어드민 브랜치)")
  - 연결표 테스트는 연결표가 가리키는 웹 spec 경로가 없을 때 · 구조 규칙 R1 은 웹 lint 설정이 없을 때로 좁혀도 됨 (실제 원인에 맞춤)
- 구조 규칙 R1 은 실패 원인(웹 기준 eslint 설정 찾기)을 확인해, 웹이 없으면 건너뛰거나 남은 작업 공간(apps/admin · packages/ui)으로만 돌게 함
- 확인: develop 에서 하네스 전체 · admin-0484 브랜치 작업 폴더에 이 파일들을 얹어 하네스 전체

## 파일 계획
- .agents/scripts/harness.test.mjs (연결표 3건)
- .agents/scripts/changeset-check.test.mjs (웹 @hav/ui 선언)
- .agents/scripts/raw-color.test.mjs (예외 목록)
- .agents/scripts/structure-rules.test.mjs (R1 2건)
- .agents/specs/0485-harness-skip-web/**
- 모두 보호 파일(.agents/scripts/**) → harness-approved 라벨

## 계획 밖 변경 이유

## 위험
- 건너뜀 조건이 넓어 develop 에서도 검사가 빠짐: develop 에서 건너뜀 0 확인
- R1 이 스크립트 쪽 문제면 테스트만으로 안 풀림: 원인 보고 뒤 판단

## 검증 계획
- develop: node --test .agents/scripts/*.test.mjs · skip 0
- admin-0484 브랜치 위: 같은 명령 · 7건 skip · fail 0
- gate

## 계획과 달라진 점
- R1 실패 원인: apps/web 을 기준으로 ESLint 설정을 찾다 못 찾음 → 통째 건너뛰면 어드민에서 admin · ui 검사도 빠져, 있는 작업 공간만 돌게 함
