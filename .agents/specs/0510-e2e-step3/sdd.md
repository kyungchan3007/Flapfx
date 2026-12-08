# SDD — 어떻게 (작업 0510)

> 요구사항: [prd.md](prd.md)

## 접근
- 단계 = 커밋
  0. 대응표(test): 0505 확정표 "컴포넌트(시계 고정)" · "단위" 행 + 0508 대응표 "남김 · 3단계" 행을 지금 e2e 테스트 이름으로 찾아 `mapping.tsv`
     - 열: e2e 파일 · 테스트 이름 · 확인 내용 · 옮길 곳(컴포넌트 · 단위 · 이미 있음) · 새 테스트 이름 · 상태
     - 이미 지워진 테스트는 "이미 지움" · 흔들림 격리 spec 은 따로 표시
  1. 모션 · 시계 → 컴포넌트 테스트: 스토리북 스토리 play 에서 가짜 타이머(`vi.useFakeTimers`)와 움직임 줄이기 설정으로 시작 · 끝 상태 · 순서를 단언 · 실제 시간을 기다리지 않음
     - 모션 확인은 e2e 에 남기지 않음(사용자 확인 12-08): 가짜 타이머로 안 멈추면 requestAnimationFrame 가짜 · motion 시간 설정 · 라이브러리 mock 으로 컴포넌트 테스트 안에서 순서 · 끝 모양 확인
     - 그래도 옮길 방법이 없는 것은 대응표에 "옮길 방법 없음 · 이유" · lead 가 목록으로 claude-desktop 에 물음 · 답 전까지 그 e2e 는 지우지 않음(답대로 처리)
  2. 계산 · 판정 · 자료 순서 → 단위 테스트: 소스 옆 `*.test.ts` · 이미 같은 값이 있으면 그 테스트 이름만 적고 새로 쓰지 않음
  0b. (12-08 범위 넓힘) 남길 기준 밖 e2e 전부를 대응표에 더함: 지금 e2e `--list` 를 기준 넷으로 나눠 기준 밖 테스트마다 행 추가 · 옮길 곳은 1 · 2 와 같은 규칙
  3. 지움(12-08 바꿈 · 묶음마다): 한 묶음을 옮겨 통과하면 그 묶음 e2e 를 바로 지우고 연결표 정리 · 대응표 상태 '지움' · 단계 끝에 몰지 않음 · 처음 정한 방식: 옮긴 곳 통과 뒤 e2e 삭제 · 빈 spec 지움 · `.agents/e2e-map.json` 정리 · 격리 목록 6개 spec 의 처리 상태 정리
- 담당
  - test: 0 ~ 3 전부 (테스트 파일 · 스토리 play · e2e · 연결표)
  - builder: test 요청 때만 · 스토리북 mock · 설정 · 부품을 따로 띄우려고 꼭 필요한 props · 일을 받으면 `.tmp/recap-builder.md` 먼저
- 테스트 먼저 원칙: 옮기기라 FAIL 단계 없음 · "옮긴 곳 통과 → e2e 삭제" 순서
- 브랜치: 처음엔 0508 위에서 땀 · #689 머지(12-08 04:29Z) 뒤 origin/develop 위로 옮김(8eaf6856) · PR base develop

## 대안 · 트레이드오프
- apps/web vitest 에 브라우저 · jsdom 환경 추가: 설정 · 의존성(lockfile · 보호)이 늘어남 · 스토리북 vitest 가 이미 브라우저 모드라 그쪽을 씀
- develop 에서 땀: 0508 이 머지되지 않아 같은 spec 을 두 브랜치가 고쳐 충돌

## 파일 계획
- storybook/web/stories/**
- storybook/ui/stories/**
- storybook/web/.storybook/**
- storybook/web/mocks/**
- apps/web/src/**/*.test.ts
- packages/ui/src/**/*.test.ts
- packages/shared/src/**/*.test.ts
- apps/web/e2e/**
- apps/web/e2e-responsive/**
- .agents/e2e-map.json
- apps/web/src/features/** (테스트용 props 만)
- .agents/specs/0510-e2e-step3/**
- 보호 파일 (12-08 사용자 결정 · 이 PR 은 사용자 확인 아래 harness-approved): `.agents/scripts/harness.test.mjs`(spec 개수 하한 · flights-chart 고정 이름) · `.agents/flaky.json` · `.agents/scripts/flaky.test.mjs`(격리 목록 정리)

## 계획 밖 변경 이유
- `apps/web/src/app/layout.tsx` · `apps/web/src/shared/nav/skip-link.tsx`(새 파일): 본문 바로가기 링크(대응표 179~185)를 스토리로 옮기려면 layout 안의 링크를 컴포넌트로 빼야 함 · 모양 · 동작 그대로 · 마크업 · 클래스 한 글자도 바꾸지 않음 · builder 담당
  - 자리는 test 제안 shared/shell 대신 이미 있는 shared/nav (새 폴더 늘리지 않음)
  - 자리 다시 바꿈(12-08): shared 에 두면 보호 하네스(harness.test.mjs)의 shared 부품 수 13 고정이 깨짐 · 사이트 전체 기능인 back-to-top 과 같이 `apps/web/src/features/skip-link/skip-link.tsx` 로 옮기고 role-boundary 허용 목록 줄은 뺌
- `storybook/web/stories/ticker/ticker-motion.stories.tsx` → `fixed-ticker.stories.tsx` 로 합침: 하네스가 color-contrast 끄기를 fixed-ticker 스토리 파일 하나만 허용(#551 시안 대기) · 같은 부품의 모션 스토리라 그 파일에 둠
- `apps/web/e2e/flights-chart.spec.ts`: 남은 테스트 0 이지만 하네스가 이름을 고정해 주석만 둔 빈 파일로 남김 · 파일 · 하네스 줄 삭제는 PR '사람이 할 일'

## 위험
- 층 고르기 빈틈(0508 과 같음): features 스토리가 기능 화면만 바뀐 PR 에서 안 돎 · 0508 사람이 할 일과 같음
- 가짜 타이머가 motion 라이브러리의 requestAnimationFrame 을 못 멈출 수 있음 · rAF 가짜 · motion 시간 설정 · mock 순으로 시도
- 확인을 잃음: 삭제는 옮긴 곳 통과 뒤에만 · 대응표로 하나씩 대조
- D1: 실행 횟수 비례 구조 없음 (하루 양 0)

- 보호 하네스 하한(12-08 발견): `harness.test.mjs` 연결표 검사가 spec 파일 45개 이상을 요구(위치가 바뀐 것 막는 장치) · 이 작업으로 40개 아래로 줄어 1개 실패 · CI gate 도 실패 · 하한을 마지막 spec 수에 맞춰 이 PR 에서 낮춤(12-08 사용자 결정 · 보호 파일 수정 허락) · 빈 spec 을 남겨 개수를 맞추지 않음

## 검증 계획
- lead 확인: 끝난 뒤 e2e `--list` 전체를 기준 넷(@critical · resp-audit · 페이지 오가는 키보드 흐름 · JS 끈 화면)으로 하나씩 분류 · 기준 밖 0
- 로컬(test): 새로 쓰거나 고친 테스트 파일만 · 스토리는 `cd storybook && npx vitest run --project web <파일>` · 단위는 해당 패키지 vitest <파일> · 파일 목록이 비면 실행하지 않음(0508 허점)
- e2e: `--list` 개수만 · 전 546 tests in 69 files (0508 30772aca)
- CI 안 돌림 · PR CI 가 돌면 취소 · review 꼭 고침 0

## 계획과 달라진 점

- 질문 목록 55 · 56 · 146 은 e2e 에 남기지 않고 단위 테스트로 바꿔 확인한 뒤 e2e 를 지운다 (12-08 사용자 답)
  - 55 · 56: 머리 스크립트가 저장된 칩을 html 의 data-recent-chips 에 표시하는 동작 단위 · 서버 첫 HTML 이 숨김 상태로 시작하는지 단위
  - 146: 화면 컴포넌트가 img 를 그리지 않는지 단위
- 범위 넓힘(12-08 사용자 지시): 0505 · 0508 표에 없던 테스트도 남길 기준 밖이면 모두 옮기거나 지움 · 단계 0b 추가 · prd 목표 · 완료 기준 갱신
- 다시 시도 41 · 149 · 161 이 처음 방법으로 안 되면 같은 식으로 단위로 바꿔 확인 · e2e 에 남기지 않음
- 삭제 시점 바꿈(12-08 사용자 지시): 단계 3 에 몰지 않고 묶음마다 옮김 통과 → 그 묶음 e2e 삭제 · 연결표 · 대응표 '지움' · 이미 옮겨 통과한 줄(사용자 집계 132줄)도 바로 지움
- 보호 파일을 이 PR 에서 고침(12-08 사용자 결정): 하네스 spec 하한 · flights-chart 빈 spec 과 고정 이름 · 격리 목록(flaky.json · flaky.test.mjs) · '사람이 할 일'로 넘기지 않음 · PR 본문에 파일마다 이유 한 줄 · 라벨은 claude-desktop 이 담
- 121 칩 순서 24가지: 스토리 한 개 15초 제한 → 3순서씩 스토리 8개로 나눔
- 164 반복문 전체 → 새 스토리 shell/scroll-stable (화면 15종 × 270 · 390 · 1280)
- 146 → 새 단위 apps/web/src/features/home/no-photos.test.ts · 55 · 56 → apps/web/src/features/currencies/chips/first-paint.test.ts
- 연결표: spec 이 빠져 목록이 빈 경로(intro · back-to-top · flights/graph)는 page-load 등으로 채움(하네스가 빈 목록 금지) · 하네스의 back-to-top 예시는 import-calc/calc-roll 로 바꿈
- 남은 목록은 remaining.md (.txt 는 .gitignore 대상)
