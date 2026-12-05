# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 기간 고르기: 서버 HTML 에 두 hero 를 모두 그리고, html 에 붙는 data 속성을 head 의 작은 인라인 스크립트가 첫 그림 전에 지금 시각으로 정함 → CSS 로 하나만 보임. 이유: 정적 빌드라 빌드 시각으로 고를 수 없고, 클라이언트 교체(useEffect)는 첫 그림에서 기본 hero 가 잠깐 보임(깜빡임). 스크립트가 꺼진 경우는 기간 판정 lib 를 쓰는 클라이언트 훅이 같은 값으로 맞춤(대체). 판정 함수(isBlackFriday(now))는 lib 한 곳 · 상수 BF_END = 2026-12-01T17:00:00+09:00.
  - 인라인 스크립트가 CSP 와 충돌하면 builder 가 멈추고 lead 에게(대안: 클라이언트 교체 + 첫 그림 숨김).
- 계산기: import-calc rules · customs-rate 를 재사용하는 lib(bf-calc) · 커스텀 훅 · tsx 에 로직 없음. 입력값은 상태에만.
- 영수증 모션: 커스텀 훅(한 번만 · 반복 없음) · prefers-reduced-motion 이면 끝 상태.
- 기간이 끝나면 다음 작업에서 코드를 지움(이번 범위 밖 · 허점에 적음).

## 대안 · 트레이드오프
- 빌드 시각으로 고르기: 12-01 17:00 에 빌드가 없으면 안 바뀜 · 고르지 않음.
- 클라이언트에서만 교체: 첫 그림 깜빡임 · 고르지 않음.

- 블프를 먼저 내므로 지금 hero 위에 기간 동안만 블프 hero 를 대신 보이게 한다(0380 기본 hero 와 독립). 0380 은 나중에 같은 자리 바꿈 구조에 기본 hero 를 넣는다.

## 파일 계획
- apps/web/src/features/home/** (블프 hero · 영수증 · 계산기 · 기간 판정 · 훅 · lib)
- apps/web/src/app/layout.tsx 또는 page head (기간 판정 인라인 스크립트가 필요하면 · 보호 파일이면 멈춤)
- apps/web/src/features/import-calc/calculator/rules.ts (재사용 · 바꾸지 않음이 원칙)
- packages/ui/src/tokens.css (필요하면)
- *.test.ts · apps/web/e2e/** · .agents/e2e-map.json (test)
- .agents/specs/0381-hero-bf/** · .agents/orchestration/TASKS.md

## 계획 밖 변경 이유
- apps/web/src/app/page.tsx: 블프 계산기가 직구 계산과 같은 관세청 과세환율(달러)을 써야 해서 첫 페이지가 kcs-import:USD 한 주를 더 받음(IMP-06).
- apps/web/src/shared/customs/{rules,customs-rate,parse-amount}.ts: 블프 계산기와 직구 계산이 같은 면세 한도 · 과세환율 규칙을 써야 하는데 기능 폴더끼리 직접 가져오기가 금지(role-boundary)라 src/shared 로 옮김. import-calc 옛 경로는 재수출 한 줄 · 값 · 동작 그대로. src/checks/combined-source.test.ts 는 새 경로를 읽게 고침.
- apps/web/e2e/default-hero.ts · 기존 홈 spec 29개: 기간 안에는 기본 hero 가 숨겨져 기존 spec 이 실패하므로 html data-hero 를 default 로 고정하는 도우미를 beforeEach 에 붙임(시계 고정은 날짜 계산이 밀려 쓰지 않음). 기간이 끝나 블프 코드를 지울 때 함께 지움.

## 위험
- head 인라인 스크립트가 CSP 와 충돌할 수 있음.
- 기간 안에는 기본 hero 가 숨겨져 기존 홈 e2e 가 한꺼번에 실패할 수 있음.
- 계산기가 직구 계산과 다른 한도 · 환율을 쓰면 두 화면 숫자가 어긋남.

## 검증 계획
- 단위: 기간 경계(끝 1초 전 블프 · 끝 시각부터 기본) · 계산기(한도 안/밖 · 틀린 입력) · 새 문구.
- 전 폭 반응형 검사(기본 hero 와 같은 기준) · 화면 확인으로 영수증이 실제로 그려지는지.
- bash .agents/checks.sh PASS · main PR 전체 e2e.

## 계획과 달라진 점
- 면세 한도 · 과세환율 규칙을 src/shared/customs 로 옮김(기능 폴더끼리 가져오기 금지 규칙 때문).
- gate 규칙 검사 3개 실패(tsx 계산 · 기능 폴더 가져오기 · color-scheme) 뒤 lib · 공통 폴더 · 삭제로 고침.
- test 확인에서 영수증 앞 장 mask 로 안 그려짐 · 도장 위치 · 320px 글자 8.3px 를 찾아 고침.
