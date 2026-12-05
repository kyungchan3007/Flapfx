# 0456 #572 중복 4건 공통으로 빼기 (Quick × 2 · 옮기기만)

작업 의도: [prd.md](prd.md) · [sdd.md](sdd.md) · Refs #572 #570

## PR A: 기본 스타일 공통 (브랜치 task/0456-dup-common-css)
- `packages/ui/src/styles/base.css` 새 파일: 두 앱 globals.css 의 겹친 html · body 기본 규칙(바탕 토큰 · 가로 넘침 clip · color-scheme · keep-all · 글꼴 매끄럽게 · 바닥 띠 flex · main:focus · 움직임 줄이기)
- `packages/ui/package.json` exports 에 `./styles/base.css` · sideEffects 는 이미 `**/*.css` 라 그대로(번들에서 안 빠짐)
- 두 앱 globals.css: `@import "@hav/ui/styles/base.css"` (tokens.css 다음) · 앱마다 다른 줄만 남김 · 다른 값은 CSS 변수로
- 확인(test): 운영 · 어드민 빌드 CSS 규칙 빠짐 없음 · 375 · 1280 develop 과 같음(어드민 포함) · 움직임 줄이기 · keep-all · 스토리북 세 층 테마 그대로(globals 가 바뀌어 부품 검증이 세 층 다 돎)

## PR B: 여행지 고르기 훅 공통 (브랜치 task/0456-dup-common-trip · PR A 머지 뒤)
- `apps/web/src/shared/trip/` 안: 저장 · 알림 함수(save-picked-trip.ts) · 목록 키보드 훅(use-list-keys.ts) · 각각 단위 테스트(test)
- use-pick-trip.ts · use-trip-switcher.ts 가 불러 씀 · 동작 · aria 그대로 · 폴더당 훅 4개 규칙
- 확인(test): 키보드로 여행지 고르기(인트로 · 홈 · 여행 물가 시트) · 관련 spec 만 로컬 · 스토리북 web PickTrip · TripSwitcher

## 파일 계획
- packages/ui/src/styles/**
- packages/ui/package.json
- apps/web/src/app/globals.css
- apps/admin/src/app/globals.css
- apps/web/src/shared/trip/**
- apps/web/src/checks/**
- storybook/**
- .agents/specs/0456-dup-common/**
- .agents/orchestration/TASKS.md

## 공통 확인
- typecheck · lint · 단위 · 부품 검증 · gate · 머지 뒤 중복 기록이 같은 4건을 다시 올리지 않는지

## 판단 기록
- 층 표: base.css 는 packages/ui 라 바뀌어도 범용 스토리북만 돎(tokens.css 와 같음 · #550 결정 "범용이 바뀌어도 범용만") · 그대로 둠

## PR A 확인 (test · 86563e02)
- node 256 · turbo 18/18 · 부품 검증 3층 40초 · 루트 lockfile 0
- 빌드 CSS 운영 · 어드민 규칙 빠짐 · 더해짐 0 (순서만 일부 다름)
- 375 · 1280 develop 대비 계산 스타일 · 위치 같음 · keep-all · color-scheme · main:focus · 가로 넘침 같음
- 고친 테스트: light-only 가 base.css 를 봄 · 색 검사 storybook/dist 건너뜀
- 기존 버그(옮기기 전부터): 고른 줄이 없을 때 위 화살표가 끝 줄이 아니라 끝에서 둘째 줄로 감 · PR B 는 옮기기만이라 그대로 고정 · 고치기는 사용자 결정 뒤 따로
- 별개 발견(test): TripSwitcher 부품은 지금 화면에서 안 쓰임(스토리만) · 여행지를 고른 뒤 /prices 에서 React #418(수화 불일치) 콘솔 오류가 develop 에도 같음 · 둘 다 이번 범위 밖

## PR B 확인 (test · 5f13c198)
- turbo 18/18 · scripts 256 · web 부품 검증 · 중복 0 · 루트 lockfile 0
- 키보드(375 · 1280 · 홈 hero 검색 · 여행 물가 시트 32단계) develop 과 다른 것 0
- 고친 테스트: 국가 코드 alpha-3 · 파일 이름 list-keys.test.ts · shared 허용 목록
