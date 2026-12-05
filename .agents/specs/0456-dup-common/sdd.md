# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- PR A(`task/0456-dup-common-css`): `packages/ui/src/styles/base.css` 새 파일 · exports 에 `./styles/base.css` · 두 앱 globals.css 는 tokens.css 다음에 import
- PR B(`task/0456-dup-common-trip` · PR A 머지 뒤): `save-picked-trip.ts` · `use-list-keys.ts` 와 각 단위 테스트 · `use-pick-trip.ts` · `use-trip-switcher.ts` 가 불러 씀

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

## 위험
- sideEffects 에서 CSS 가 빠지면 번들에서 기본 규칙이 사라짐(이미 `**/*.css` 포함)
- 어드민 `.adm` 틀과 규칙 충돌

## 검증 계획
- 빌드 CSS 규칙 비교 · 375 · 1280 계산 스타일 비교(어드민 포함)
- 움직임 줄이기 · keep-all · 스토리북 세 층 테마
- 키보드 여행지 고르기 비교 · 관련 spec 만 로컬 · 중복 기록 재확인

## 계획과 달라진 점
- 고친 테스트: light-only 가 base.css 를 봄 · 색 검사 storybook/dist 건너뜀 · 국가 코드 alpha-3 · shared 허용 목록
- 옮기기 전부터 있던 버그(고른 줄 없을 때 위 화살표가 끝에서 둘째 줄로 감)는 그대로 둠 · 수정은 사용자 결정 뒤 별도
- 범위 밖 발견: TripSwitcher 는 화면에서 안 쓰임(스토리만) · 여행지 고른 뒤 /prices React #418 은 develop 에도 있음
