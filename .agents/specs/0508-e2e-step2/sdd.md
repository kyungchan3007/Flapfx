# SDD — 어떻게 (작업 0508)

> 요구사항: [prd.md](prd.md)

## 접근
- 단계 = 커밋 (작업서 순서)
  0. 목록(test): 확정표의 대상 행을 지금 e2e 테스트 이름으로 찾아 `mapping.tsv` 초안을 만든다
     - 열: e2e 파일 · 테스트 이름 · 확인 내용 · 대상 부품(파일 경로) · 스토리 이름(빈칸) · 상태(옮김 / 남김 · 이유 / 이미 지움)
     - 0507 에서 지워진 테스트는 "이미 지움" · 줄 번호는 0507 뒤 밀렸으니 이름으로 찾음
     - 키보드로 페이지를 오가는 확인은 "남김 · 키보드 흐름"
  1. 접근성 검사 확인: ui · web 스토리 전체가 지금 axe 위반 0 으로 도는지 확인 (이미 켜져 있음 · 설정 변경 없으면 커밋 없음)
  2. 부품별 스토리 + play: `mapping.tsv` 를 부품별로 묶어, 묶음 하나 = 커밋 하나
     - 위치 · 색 · 간격은 e2e 의 숫자 단언을 그대로 옮김(getBoundingClientRect · getComputedStyle) · 스크린샷 비교는 꼭 필요할 때만, 쓰면 기준 그림은 CI 와 같은 리눅스에서
     - 폭: 스토리 `globals.viewport` 로 270 · 390 · 넓은 화면 · 옵션은 `storybook/web/.storybook/preview.tsx` 에 w270 · w390 추가
     - 자료는 고정 props 로 · 자료 · 시계에 묶인 확인은 3단계라 옮기지 않음
  - axe 위반을 고칠 수 없는 스토리(제품 색 · 구조를 바꿔야 하는 경우)만 그 스토리의 `parameters.a11y.test` 를 "todo" 로 낮춘다 · 규칙을 끄지 않음 · mapping.tsv 와 PR 본문에 스토리마다 이유 한 줄 (claude-desktop 보탬 12-07 15:27Z)
  3. 접근성 옮김: 접근 이름 · 역할 · 대비 · 규칙 위반 확인을 같은 스토리에 (axe 는 스토리마다 자동 · 이름 · 역할은 play 의 getByRole)
  4. 지움: 옮긴 확인이 스토리에서 통과한 뒤 e2e 테스트를 지우고, 빈 spec 은 파일째 지우고 `.agents/e2e-map.json` 정리 · `mapping.tsv` 의 스토리 이름 칸 채움
- 담당
  - test: 0 · 2 · 3 · 4 (스토리 파일 `*.stories.tsx` 와 play 단언 · e2e 삭제 · 연결표) · 로컬 확인
  - builder: test 가 요청할 때만 · 스토리용 mock(`storybook/web/mocks/**`) · 스토리북 설정(`storybook/web/.storybook/**`) · 부품을 따로 띄우려고 꼭 필요한 props
  - team.md 에 `storybook/` 담당이 적혀 있지 않아 이 작업에서 위처럼 나눔 (스토리 + play 는 테스트 · 설정 · mock 은 구현)
- 테스트 먼저 원칙: 이 작업은 이미 있는 확인을 옮기는 일이라 FAIL 단계가 없다. 대신 "스토리에서 통과 → e2e 삭제" 순서를 지킨다

## 대안 · 트레이드오프
- 스크린샷 비교 위주: #675 본문 방향이지만 기준 그림이 OS · 글꼴마다 달라 관리가 무겁다 · 작업서대로 숫자 단언 우선
- 페이지 단위 스토리: 자료 · 라우터 mock 이 커져 e2e 와 다를 게 없다 · 부품 단위로
- 접근성 e2e 를 그대로 둠: 2단계 범위 보탬(#675 댓글)과 어긋남

## 파일 계획
- storybook/web/stories/**
- storybook/ui/stories/**
- storybook/web/.storybook/**
- storybook/ui/.storybook/**
- storybook/web/mocks/**
- apps/web/e2e/**
- apps/web/e2e-responsive/**
- .agents/e2e-map.json
- apps/web/src/features/** (스토리용 props 만 · 화면 결과 그대로)
- apps/web/src/shared/** (위와 같음)
- packages/ui/src/** (위와 같음)
- .agents/specs/0508-e2e-step2/**

## 계획 밖 변경 이유
- .agents/scripts/storybook-select.mjs · .agents/scripts/storybook-select.test.mjs (보호 파일 · 사용자 승인 12-07 16:5xZ) — review 꼭 고침: web 층이 apps/web/src/shared/ 만이라 features · app 만 바뀐 PR 에서 옮긴 스토리가 돌지 않음 · web 층에 apps/web/src/features/ · apps/web/src/app/ 추가 · 테스트의 features → [] 단언을 web 으로 · WIDTHS web 에 270 · 390 추가(사용자 보탬 12-08 04:01Z) · web 부품 검증 폭 4 → 6 · app/layout.tsx → [] 단언은 새 규칙과 어긋나 뺌
- docs/architecture.md 층 · 폭 표는 옛 내용으로 남음 · 이 작업 범위 밖 · 따로 고침
- storybook/tsconfig.json — 통화 구역 스토리가 features 부품을 가져오며 csstype 이 storybook · 루트 node_modules 두 벌로 갈려 타입 검사 실패(TS2322 · 제품 오류 아님) · 타입을 한 벌로 맞춤

## 위험
- 층 고르기 빈틈: `storybook-select.mjs`(보호)는 `apps/web/src/shared/` 만 web 층으로 본다. `apps/web/src/features/**` 부품 스토리는 그 부품만 바뀐 PR 에서 돌지 않는다 → 리뷰 꼭 고침 · 사용자 승인으로 이 PR 에서 해결(1ea4a06c)
- 폭 표: 같은 파일의 WIDTHS(web 320 · 375 · 768 · 1280)에 270 · 390 이 없다 · 사용자 보탬으로 이 PR 에서 270 · 390 추가(1ea4a06c) · 처음 이 폭에서 도는 스토리가 CI 에서 실패할 수 있음
- 확인을 잃음: e2e 를 먼저 지우면 확인이 사라진다 · 스토리 통과 확인 뒤에만 지우고 대응표로 하나씩 대조
- 부품이 페이지 자료 · 레이아웃(부모 폭 · 컨테이너 쿼리)에 기대는 확인은 스토리에서 값이 달라질 수 있다 · 스토리에 같은 폭 틀을 감싸고, 재현 못 하면 남김
- 작업량이 커서 한 세션에 끝나지 않을 수 있다 · 단계 단위로 커밋 · 푸시 · 컨텍스트 70% 넘으면 끊고 RECAP
- D1: 스토리북 · `--list` 는 D1 을 읽지 않음 · 실행 횟수 비례 구조 없음 (하루 양 0)

## 검증 계획
- 로컬(test): `cd storybook && npx vitest run --project web <바꾼 스토리>` · ui 도 같게 · 바꾼 스토리만
- e2e: `npx playwright test --list -c apps/web` 로 전후 개수만 · 로컬 e2e 실행 없음
- CI: 사용자가 정리 뒤 한 번 · PR 최신 커밋 gate COMPLETED + SUCCESS
- review: PR 연 직후 한 번 · 꼭 고침 0
- 전: 982 tests in 84 files (develop 1d7646dc)

## 계획과 달라진 점
- 단계 1: 접근성 검사는 0455 부터 켜져 있어 설정 변경 없음
- a11y todo: 보호 테스트(0455)가 금지해 쓰지 않음 · 고칠 수 없는 위반(휴대폰 바닥 띠)은 e2e 에 남김 · todo 스토리 0
- 남김 49: 키보드 흐름 · 3단계 · 여러 페이지 · 하이드레이션 · 문서 구조 · 넘침 · 실제 입력 · flags.spec(격리 목록) · tokens.spec(색 값 검사가 스토리 기대값을 막음)
- 부품별 묶음 대신 구역 스토리(고정 props 로 여러 부품) 추가 · 페이지 배치 확인을 옮기려고
- builder 몫 추가: preview.tsx 폭 270 · 390 · preview.css @source features · app · next-navigation mock(useRouter · setPathname) · storybook/tsconfig.json csstype 한 벌
- 제품 소스 변경 없음 (갈림점 기준)
- 결과: e2e --list 982(84파일) → 546(69파일) · 옮김 182 · 빈 spec 15 삭제
