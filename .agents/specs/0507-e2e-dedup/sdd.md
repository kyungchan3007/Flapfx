# SDD: 어떻게

> 요구사항: [prd.md](prd.md) · 근거: .agents/specs/0505-e2e-step1/confirmed.tsv · .tmp/e2e-survey/decided.json (로컬) · #684

## 접근 (한 커밋 = 한 종류 · 순서 R1 → R2 → R3 → R4)
1. R1 반복문: for · forEach · test.describe 반복 위치를 모두 찾아 대표 1개 · 폭은 [270, 390, 1440 또는 넓은 화면 기본]
   - resp-audit WIDTHS = [270, 390, 1440] · e 항목 폭도 같은 기준
2. R2: confirmed.tsv 에서 decided.json 지움 → 0505 남김/옮김 137행을 spec-reader 로 다시 읽어 결정 · confirmed.tsv 를 고침(결정 · 이유)
3. R3: 남김 테스트 중 @wide 없는 것을 다시 봄 · 기준은 0505 와 같음(레이아웃 · 넘침 · 탭 크기 확인은 태그 금지)
4. R4: 같은 화면을 보는 spec 묶음을 찾아 한 파일로 합치고 겹치는 확인은 하나 · 빈 파일 삭제 · .agents/e2e-map.json 줄 정리
- 일 나눔: test 가 1 ~ 4 (e2e spec · e2e-map.json · confirmed.tsv) · lead 가 prd · sdd · trace · PR · 리뷰 요청 · PR CI 시작되면 취소
- 단계마다 `npx playwright test --list` 실행 수(web 넓은 · 휴대폰)와 로드 오류 0 · 실행은 하지 않음

## 파일 계획
- apps/web/e2e/** (지움 · 합침 · 태그 · 폭 목록)
- apps/web/playwright.config.ts (필요할 때만)
- .agents/e2e-map.json (지운 · 합친 파일 줄)
- .agents/specs/0505-e2e-step1/confirmed.tsv (R2 결정 갱신)
- .agents/specs/0507-e2e-dedup/**

## 계획 밖 변경 이유

## 위험
- 폭 줄임으로 중간 배치 경계 회귀를 2단계 전까지 놓침 → 사용자 결정 · PR 한계에 적음
- 대표 1개가 짧은 데이터라 넘침을 놓침 → 가장 긴 값을 대표로
- 합친 spec 의 beforeEach · 도우미 차이로 깨짐 → --list 로드 오류 0 · CI 전체에서 확인(사용자가 돌릴 때)
- 연결표가 지운 · 합친 파일을 가리킴 → e2e-map.json 정리 · 하네스 테스트가 잡음

## 검증 계획
- 단계마다 --list 수 · 로드 오류 0
- review 꼭 고침 0
- CI 는 사용자가 돌림 · 결과 실패 spec 만 고침

## 허점
-
