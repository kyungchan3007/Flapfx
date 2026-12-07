# SDD: 어떻게

> 요구사항: [prd.md](prd.md) · 근거: .tmp/e2e-survey/decided.json (로컬) · results/b1~b8.txt · #684

## 접근 (한 커밋 = 한 단계)
1. 분류 확정 (R1)
   - test 가 spec-reader 를 파일 묶음마다 불러 644건을 읽음 · 묶음은 병렬
   - 결과를 confirmed.tsv 로 이 폴더에 (열: spec:줄 · 결정 · 이유) · 애매 231건은 b1~b8 결과를 그대로 옮김
   - lead 가 결정별 개수와 decided.json 대비 바뀐 건수를 trace 에 남김
2. 지움 (R2): confirmed.tsv 의 지움만 · 빈 파일은 삭제 + e2e-map.json 줄 정리
3. 한 화면에서 한 번 (R3)
   - 방식: 테스트 이름에 태그 `@wide` · apps/web/playwright.config.ts 와 apps/admin/playwright.config.ts 의 휴대폰 프로젝트에 `grepInvert: /@wide/`
   - 기준: 폭과 상관없는 확인(문서 · 링크 대상 · 자료 · 동작 결과)만 · 레이아웃 · 넘침 · 탭 크기 확인은 태그 없음
   - 이미 @design 표시가 있으면 함께 둠 (태그 여러 개 허용)
4. 폭 반복 줄이기 (R4): for 폭 목록 반복을 경계 폭만 · 예 resp-audit:98 · resp-audit:155 · min-12:71 · calc-title:46
5. 여정 태그 (R5): 여정 spec 의 test 이름에 `@critical` · 그중 5개 안팎 `@smoke`
   - @smoke 후보: 연결표 smoke 목록(home · currency-switch · prices-redesign · flights-window · calc-redesign)의 대표 여정 하나씩
   - 대체 계획(실행하지 않음): 연결표 smoke 목록을 `--grep @smoke` 로 바꾸려면 e2e-select.mjs · checks.yml 변경 필요 → 보호 파일이라 2단계 이후 사람 승인과 함께
- 일 나눔: test 가 1 ~ 5 전부(e2e spec · playwright 설정 · e2e-map.json · confirmed.tsv) · lead 가 prd · sdd · trace · 개수 확인 · PR · 리뷰 요청
- 세기: 단계마다 `npx playwright test --list` 실행 수(돌리지 않고 셈) · 넓은 화면 · 휴대폰 따로

## 파일 계획
- apps/web/e2e/** · apps/admin/e2e/** (지움 · 태그 · 폭 목록)
- apps/web/playwright.config.ts · apps/admin/playwright.config.ts (grepInvert 한 줄)
- .agents/e2e-map.json (빈 파일 줄 정리)
- .agents/specs/0505-e2e-step1/** (confirmed.tsv 는 test 가 씀)

## 계획 밖 변경 이유

## 위험
- 규칙 분류가 틀려 필요한 확인을 지움 → 644건 모두 다시 읽은 뒤에만 지움 · 지움 이유 한 줄 필수
- 남김 테스트가 지운 테스트의 준비(beforeEach · 도우미)에 기대 깨짐 → 지운 뒤 --list 로 파일 로드 오류 0 · 바꾼 spec 만 로컬 실행
- @wide 기준이 넓어져 휴대폰에서만 나는 문제를 놓침 → 레이아웃 · 넘침 · 탭 크기는 태그 금지
- 연결표가 지운 파일을 가리켜 develop e2e 가 깨짐 → 2단계에서 e2e-map.json 정리 · 하네스 테스트(e2e-map 실존 확인)로 잡힘
- PR 이 크다 → 단계마다 커밋 · 리뷰는 단계 커밋 목록과 confirmed.tsv 를 함께 넘김

## 검증 계획
- 단계마다 --list 실행 수 · 로드 오류 0
- test 로컬: 바꾼 spec 만 (e2e-select 기준 · 전체 아님)
- PR gate (develop · 연결표로 고른 spec) · rev-review 꼭 고침 0
- PR 본문: 전후 실행 수 한 줄 · 600번 비교

## 허점
-
