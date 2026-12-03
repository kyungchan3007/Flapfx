# 계획

## 무엇을 · 왜
- 화면에 들어올 때 나타나는 모션(투명 → 보임)이 있는 줄 · 칸이 아직 투명할 때 Tab 초점을 받음 → 보이지 않는 곳에 초점 (12-03 0436 · 0437 미리보기 375 홈: "항공료 그래프 자세히" · 도착지 줄 4개 · #551 2차 "숨은 초점": 통화 둘러보기 목록 · 물가 띠 · 항공 날짜 등)
- 원인 추정(확인 필요): 공용 훅 `packages/ui/src/hooks/motion/use-fade-up.ts` · `use-slide-in.ts` 가 화면에 들어오면 `fill: "backwards"` + 늦춤으로 opacity 0 부터 그림 → Tab 으로 스크롤되어 들어오는 순간 초점 요소가 투명 · 기능 폴더의 자체 등장 모션(use-destinations-pill · use-window-months · airfare-motion · use-year-chart 등)도 같은 모양이면 대상
- 고침(lead 결정): 공용 훅에서 한 번에 · 묶음 안 요소가 초점을 받으면(focusin) 그 묶음의 나타나기 애니메이션을 바로 끝 상태로(finish) · 초점이 이미 안에 있으면 시작하지 않음 · 마우스로 보는 화면 · 모션은 그대로 · 높이 · 위치 변화 없음 · 자체 모션은 같은 규칙을 공용 함수로(2곳 이상 공통)

## 애매한 곳
- 대상 전부는 test 가 먼저 훑어 목록으로 줌(keys.mjs · 홈 · 통화 · 물가 · 여행 타이밍 · 직구 · 소개 · 375 · 1280) → builder 가 그 목록 기준으로 고침
- #551 기록(이슈 댓글)은 lead 가 PR 때 남김

## 파일 계획
- packages/ui/src/hooks/motion/**
- packages/ui/src/hooks/view/**
- packages/ui/src/components/motion/**
- packages/ui/src/lib/motion/**
- apps/web/src/features/home/destinations/use-destinations-pill.ts
- apps/web/src/features/home/destinations/destination-table.tsx
- apps/web/src/features/flights/window/use-window-months.ts
- apps/web/src/features/flights/calendar/airfare-motion.ts
- apps/web/src/shared/rate/use-year-chart.ts
- apps/web/src/features/home/hero/hero.css
- apps/web/src/features/home/dec-sea/**
- .changeset/*.md
- apps/web/e2e/**
- packages/ui/src/**/*.test.ts
- .agents/e2e-map.json
- .agents/specs/0442-focus-before-reveal/**
- .agents/orchestration/TASKS.md
<!-- 기능 폴더 모션은 test 목록에 있을 때만 · 테스트는 test -->

## 대상 목록 (test 측정 · 12-03 09:36 · 375 · 1280 · 7개 페이지 · Tab 순간 투명도 < 0.5)
- 공용 FadeUpGroup(use-fade-up): 홈 375 "항공료 그래프 자세히"(year-bars) · /currencies 1280 목록 줄(browse-list) · /prices 1280 물가 띠 링크(price-bands)
- 홈 도착지 줄: use-destinations-pill 접힌 알약 상태 · destination-table.tsx:28 인라인 opacity → 초점 오면 상태 'final'
- /flights 1280 날짜 칸: airfare-motion.ts 첫 등장 떠오름 → 초점 오면 finish
- 대상 아님: /calc 라디오(calc-form.tsx:76 · 일부러 opacity 0 · 라벨 보임) · use-window-months · use-year-chart(안 걸림)

## 계획 밖 변경 이유
- apps/web/src/features/home/hero/hero.css · dec-sea 등장 클래스: 홈 첫 장 로드 모션(hp-rise 0.7초) 직후 0.3초 안 초점이 투명 · 같은 문제라 :focus-within 에서 모션 끔 (test 알림 · lead 결정)
- packages/ui/src/lib/motion/reveal.ts: 공용 함수 revealUnlessFocused(root, start) · 초점이 안에 있으면 시작 안 함 · 움직이는 중 focusin 이면 finish · 공용 훅 둘과 기능 폴더 모션이 함께 씀(2곳 이상 공통 규칙) (builder 알림 · lead 승인)

## 완료 기준
- [ ] PR 최신 커밋 CI gate PASS
- [ ] Tab 으로 간 줄 · 칸 opacity 1 (e2e) · keys.mjs 숨은 초점 0 (375 · 1280)
- [ ] 마우스 화면 모션 그대로 · 높이 · 위치 변화 없음
- [ ] PR 제목 "작업 0442: 접근성 나타나기 전 초점" · #551 기록

## 허점

## 확인 기록
- test 84392027: ui 단위 327(reveal 4건) · web 1161 · 타입 6/6 · build · focus-reveal 18/18 · focus.mjs 375 · 1280 7쪽 0건(/calc 라디오 제외) · 접힌 알약 줄 Tab 으로 닿음 · 마우스 모션 그대로
- hero 로드 모션: CSS 규칙(첫 시도 · 초점이 나가면 되감김) 대신 home/hero/ask/use-finish-on-focus.ts 훅이 초점 오면 CSS 애니메이션 finish · ac06f4c6
- 0441 과 같은 폴더(home/hero/ask) · hero-ask.tsx import 줄 겹침 → 0441 먼저 머지 뒤 0442 를 develop 위로 맞추며 해결(lead)
- 남는 경우(lead 받음): 스크립트 붙기 전 0.15초 안에 두 번 Tab 하면 떠난 칸이 모션 중간으로 돌아감 · 지금 초점 받은 칸은 늘 투명도 1 · 요구(초점 받은 요소가 보임)는 충족 · 막으려면 입력칸 · 칩 모션 모양을 바꿔야 해 하지 않음
- develop 위로 맞춤(0441 머지 뒤): 작업 보드 · e2e 연결표(focus-reveal · home-placeholder 둘 다) 충돌을 합쳐 풂 · 0441 훅이 지워져 hero-ask.tsx 코드 충돌 없음 · apps/web tsc --noEmit 통과(lead)
