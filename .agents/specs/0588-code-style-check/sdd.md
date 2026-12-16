# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 새 `.agents/scripts/code-style-rules.mjs` (structure-rules.mjs 와 같은 모양: 파일 하나 검사 함수 + 단독 실행은 저장소 전체)
  - 줄 길이: 줄마다 300 넘음
  - 삼항 안 삼항 · className 안 조건: TypeScript 컴파일러 API 로 tsx · ts 를 읽어 판단 (정규식은 문자열 · 주석에 잘못 걸림)
    - className 값(JSX 속성 className 의 식)에 ConditionalExpression · `&&` 가 있으면 위반 · 표에서 고르기 · 받은 값 붙이기는 통과
  - CSS: `@media` 안의 폭 조건(px · rem · em 값) → 위반 · `@variant` 이름 붙은 기준만 통과
  - CSS · ts: `prefers-reduced-motion` 문자열은 packages/ui/src/tokens.css · packages/ui/src/lib/motion/reduced-motion.ts 에서만
  - 같은 className 반복: tsx 의 고정 className 문자열 중 같은 값이 서로 다른 파일 3곳 이상이면 경고 목록(막지 않음)
- 기준 목록 `.agents/code-style-baseline.json`: { 파일: { 규칙: 개수 } } · 지금 develop 위반을 그대로 적음
  - 막음 = 파일의 규칙별 개수가 기준보다 많을 때 · 기준에 없는 파일은 0
  - 줄었으면 통과 + "기준 목록을 N 으로 줄이세요" 안내 (자동으로 고치지 않음 · 사람 승인 파일)
- 연결
  - 커밋 전: precommit-scan.mjs 가 스테이징한 ts · tsx · css 에 대해 부름 (지금 ts · tsx 만 보던 대상에 css 추가)
  - 게이트: checks.sh step_harness 에 "코드 모양 규칙 (작업 0588)" 한 줄
  - PR 댓글: dup-report.yml 의 댓글 글에 className 반복 경고 목록을 덧붙임 (새 workflow 만들지 않음)
- 문서: docs/architecture.md 코딩 규칙 표의 (예정) 세 칸 · 줄 길이 · 삼항 · className 조건 행을 실제 위치로 · 예외 고치는 법에 기준 목록 한 줄

## 파일 계획
- builder
  - .agents/scripts/code-style-rules.mjs (새)
  - .agents/code-style-baseline.json (새)
  - .agents/scripts/precommit-scan.mjs
  - .agents/checks.sh
  - .github/workflows/dup-report.yml
  - .agents/scripts/dup-report.mjs (경고 목록을 댓글에 붙일 때만)
  - .agents/protected.txt (기준 목록을 보호 파일로)
  - docs/architecture.md
- test
  - .agents/scripts/code-style-rules.test.mjs (새 · 규칙마다 걸림/통과 · 기준 목록 늘어남/같음/줄어듦)
  - .agents/scripts/precommit-scan.test.mjs (css 대상 추가)
- .agents/specs/0588-code-style-check/**

## 위험
- TypeScript API 로 전체를 읽으면 게이트가 느려짐 → 파일마다 createSourceFile 만(타입 검사 없음) · 시간을 trace 에 기록
- 기준 목록이 커서 다음 작업에서 자주 충돌 → 파일 · 규칙별 개수만 (줄 번호 없음)
- 보호 파일이라 사람 승인 필요 → PR 에 harness-approved 라벨은 claude-desktop 이 붙임 · 화면에 PR 번호

## 검증 계획
- 작업 종류: 동작(새 검사) → 규칙마다 단위 테스트(하네스 자체 테스트 · node --test)
- test: 단위 먼저(FAIL) → builder 구현 → 지금 develop 전체에 돌려 기준 목록과 같아 막힘 0 확인 → CI gate

## 커밋 경고 판단
- 기록 없음

## 허점
- 기록 없음
