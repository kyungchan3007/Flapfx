# SDD — 어떻게 (작업 0511)

> 요구사항: [prd.md](prd.md)

## 접근
- 좁은 폭 수정은 좁은 폭 구간(기존 sm 미만 · 필요하면 컨테이너 기준) 안에서만 · 넓은 화면 규칙은 건드리지 않음
- 1 메뉴 판: `packages/ui` nav-bar · use-nav-menu 에 뒤 어둡게 덮개 · 바깥 누르기 · Esc · body 스크롤 막기 · 닫을 때 초점 되돌림 · 모양은 기존 토큰(둥근 모서리 · 그림자)
- 7 항공 칩 더보기: 통화 상세 `ChipMoreSheet` · `use-chip-sheet`(@hav/ui side-panel 훅) 방식을 그대로 씀 · 휴대폰 폭에서만 시트 · 넓은 화면은 지금 판
  - 두 곳에서 쓰게 되면 공통 자리(shared)로 옮김 (코드 구조 기준: 2곳 이상은 공통)
- 2 · 3 · 5 · 6 · 8 · 10 · 11: 줄바꿈 단위(word-break keep-all · nowrap) · flex-wrap · grid 두 칸 · min-w-0 로 꺾임 · 잘림 해결
- 9 · 12: 기존 간격 토큰으로 여백 값 맞춤
- 4: 270 폭으로 모든 페이지 스토리를 훑어 위 목록 밖 깨짐을 찾아 함께 고침 · 찾은 곳은 '계획과 달라진 점'에
- 담당
  - builder: 1 ~ 12 구현 · 타입 검사 · 바꾼 파일 lint · 푸시
  - test: 고친 곳마다 270 스토리 + play 단언 · 메뉴 판 닫기 · 스크롤 막기 컴포넌트 테스트 · 1280 배치 그대로 확인 · a11y

## 대안 · 트레이드오프
- 항공 칩 시트를 새로 만들기: 같은 동작이 두 벌 생김 · 재사용함
- 시안 먼저: 사용자가 시안 없이 이슈 모양대로 하라고 함

## 파일 계획
- packages/ui/src/components/layout/nav-bar.tsx
- packages/ui/src/hooks/nav/**
- packages/ui/src/**/*.css
- packages/ui/src/**/*.test.ts
- apps/web/src/shared/nav/**
- apps/web/src/shared/trip/**
- apps/web/src/features/home/**
- apps/web/src/features/flights/**
- apps/web/src/features/currencies/chips/**
- apps/web/src/features/prices/route/**
- apps/web/src/features/import-calc/**
- apps/web/src/shared/** (7번 시트를 공통으로 옮길 때 · 4번 재점검에서 찾은 곳)
- apps/web/src/**/*.test.ts
- storybook/web/stories/**
- storybook/ui/stories/**
- .changeset/** (@hav/ui 변경 기록)
- .agents/specs/0511-fold-270/**

## 계획 밖 변경 이유
- features/currencies/browse · more · prices/bands: 4번 270 재점검에서 찾은 곳

## 위험
- 넓은 화면 회귀: 좁은 폭 규칙이 새어 나감 · 1280 스토리로 배치 그대로 확인
- 메뉴 판 스크롤 막기가 닫힌 뒤 풀리지 않음 · 페이지 이동 때 남음 · 닫기 · 언마운트 둘 다 확인
- 레이아웃 이동: 시트 · 덮개가 아래 요소를 밀면 안 됨 (fixed)
- @hav/ui 변경 → 어드민도 쓰는지 확인 · 버전 등급 사용자 확인
- D1: 실행 횟수 비례 구조 없음 (하루 양 0)

## 검증 계획
- 로컬(test): 새로 쓰거나 고친 스토리 · 테스트 파일만 · 270 · 390 · 1280
- 로컬(builder): 타입 검사 · 바꾼 파일 lint
- e2e 늘리지 않음 · resp-audit 은 CI 가 돌림
- PR gate(COMPLETED + SUCCESS) · review 꼭 고침 0 · 버전 등급 사용자 확인 뒤 머지

## 계획과 달라진 점
- 4번에서 찾아 함께 고친 곳
  - 직구: 수입물가 두 칸 숫자 꺾임 · 과세환율 글자판 넘침
  - 통화: 둘러보기 표 · 다른 나라 통화 목록의 이름 줄임표 (360 미만 두 줄)
  - 물가: 노선 · 묶음 목록의 긴 나라 이름 꺾임
- 남긴 것
  - 이용 안내의 긴 괄호 글: 괄호 앞 줄바꿈이라 그대로
  - 물가 320 폭 환율 기준일이 붙임표에서 줄바꿈: 270 에는 없음 · 문구 고정
- 7번 시트 훅 use-chip-sheet(+usePhone)를 features/currencies/chips/more-sheet 에서 apps/web/src/shared/sheet 로 옮김 · 화면 부품(.tsx)은 각 feature 에 둠(보호 하네스 shared 부품 수 13) · 항공은 features/flights/calendar/city-sheet.tsx
- 테스트 값 고침(test): calc-blue.test.ts 직구 휴대폰 아래 여백 · redesign-foundation.test.ts SHADOW_OK 에 nav-bar.tsx(#666 1번 그림자 · 사용자 결정) · role-boundary.test.ts shared 허용 목록에 sheet/use-chip-sheet.ts
- 11번 윗줄은 320 미만 규칙 대신 flex-wrap (정확히 320 에서 넘침이 남아서)
- 흔들림 후보 2(이번 변경 전후 같음): currencies/chips-motion '밀림' · chips '시트 열림' 이 로컬에서 각각 한 번 실패 뒤 반복 통과 · CI 에서 나오면 따로 원인 확인
- 적용 폭 정리 (12-08 사용자 결정)
  - 1번 메뉴 판 · 7번 칩 더보기 바텀 시트: 휴대폰 전체 그대로
  - 11번 하루 예산 두 줄: max-sm → max-[359px] (다른 좁은 폭 규칙과 같은 구간 · 360 이상은 운영 그대로)
  - 12번 직구 제목 아래 여백 42 → 24px: max-[359px] 에서만 (기본 pb-[12.875rem] 되돌림)
  - 스토리: 390 은 원래 모양(하루 예산 한 줄 · 직구 여백 42px) 단언
