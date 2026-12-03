# SDD: 어떻게

> 요구사항: [prd.md](prd.md) · 원문: [request.md](request.md) (작업서 원문의 "바꿀 것" · "지킬 것" · "접근성" 이 세부 기준)

## 접근
- 시안 값(CSS · 마크업)은 `.tmp/hero-sea/handoff/C-postcard.dc.html` · `A-board.dc.html` 에서 가져옴 (`<!--hero-->` 넓은 화면 · `<!--hero-n-->` 휴대폰) · 캡처 같은 폴더 png
- 캐러셀(`features/home/carousel/`)
  - 장 id: `card`(C 엽서) · `board`(A 안내판) · `sea`(여행 타이밍 · 기존 id 유지) · 블프 `bf` 는 장 목록에서 뺌(폴더 · bf-period 는 그대로 · 범위 밖)
  - 장 시간 card 7000 · board 7000 · sea 7000 · 기간 밖이면 `sea` 한 장(지금 블프 방식 그대로)
  - 기간: 새 `dec-sea/sea-period.ts` 에 끝 시각 상수 한 곳 `SEA_END = "2026-12-31T23:59:00+09:00"` · 지금 `heroScript` 와 같은 방식으로 첫 그림 전 html `data-hero`(sea | default) 지정 → layout 인라인 스크립트가 새 판정을 씀
  - APG 캐러셀 구조로 바꿈: 묶음 `section role="region" aria-roledescription="캐러셀" aria-label="오늘의 여행 소식"` · 장 `role="group" aria-roledescription="장" aria-label="n / 3 · 제목"` · 숨은 장 `inert` + `aria-hidden`
  - 멈춤/재생 단추(보이는 단추 · `data-testid="hero-play"` · 이름 "자동 넘김 멈춤" ↔ "자동 넘김 재생" · `aria-pressed` 안 씀 · 이름이 바뀜)
  - 점 단추: 이름 "n번째 장: 제목" · 지금 장 `aria-current="true"` (tablist/tab 역할은 뺌 · APG 그룹 방식) · 이전/다음 이름 유지 · 누르는 영역 44×44 이상
  - 장 묶음 `aria-live`: 자동 넘김 중 "off" · 단추로 넘길 때 "polite"
  - 움직임 줄이기면 자동 넘김 처음부터 꺼짐(지금도 꺼짐 · 유지) · 엽서 넘김 · 글자판 넘김도 끔
- 새 폴더 `features/home/dec-sea/` (12월 동남아)
  - `sea-period.ts`(기간) · `sea-places.ts`(도시 여섯 · 칩 네 개 · 통화 · 공항 코드) · `sea-view.ts`(빌드 값 → 엽서 · 안내판 행: 환율 · 1만원이면 · 물가(한국 100) · 90일 신호 · 없으면 null) · `sea-copy.ts`(문구)
  - C: `sea-card-hero.tsx`(왼쪽은 기존 `HeroAsk` · `HeroPickFacts` · 칩 규칙 `.hp-chips` 재사용 · 오른쪽 `sea-postcards.tsx`) · 엽서 넘김 상태는 기존 `use-hero-deck` 를 재사용(필요하면 덱에 넣을 도시 목록을 인자로 받게 일반화 · 새 훅 복제 금지)
  - A: `sea-board-hero.tsx` · 안내판은 낭독기용 `table`(열 머리 도시 · 1만원이면 · 물가 · 환율 신호) · 글자판 넘김 장식은 `aria-hidden` · 처음 보일 때 한 번(`use-flap-once.ts` 또는 기존 글자판 부품 재사용)
  - 스타일 `dec-sea/sea.css` · 엽서 · 안내판 글자 cqw · 바탕 `--color-ultramarine`(#2438a8) · 노랑 기존 토큰 · 새 색 토큰 없음(엽서 그림 색만 예외)
  - 숫자 칸 상태 알림: 칩을 누르면 숨은 알림 한 줄("방콕 · 오늘 환율 n원")만 `aria-live="polite"` · 칸 전체 live 아님 · 초점은 칩에 남음
- `home.tsx`: slides 에 card · board 넣음 · 필요한 값(rates · signals · levels · windowDays) 넘김
- 코드 구조: tsx 로직 없음(계산은 .ts · 상태는 use-*.ts) · 2곳 이상 쓰면 공통

## test · builder 약속 (testid · 속성)
- 유지: `hero-carousel` · `hero-slide`(data-slide · data-active) · `hero-prev` · `hero-next` · `hero-tab`(data-slide · 점 단추) · `hero-progress` · `home-hero` · `hero-search` · html `data-slide` · `data-hero`
- 바뀜: `hero-tabs` 는 tablist 역할 없이 점 묶음 · `hero-tab` 은 role 없는 button + `aria-current`
- 새로: `hero-play`(멈춤/재생) · `hero-live`(장 묶음 aria-live 자리) · `sea-card`(C 장 section) · `sea-postcard`(엽서 · data-city · data-front) · `sea-chip`(data-city) · `sea-announce`(숨은 알림 한 줄) · `sea-board`(A 장 section) · `sea-board-row`(data-code) · `sea-rate`(값 · 없으면 "—" + 숨은 글 "값 없음")
- 장 id 문자열: `card` · `board` · `sea` · html data-hero 값 `sea` | `default`
- 바꿀 일이 생기면 lead 에게 먼저 알림 (두 담당이 같은 이름을 씀)

## 대안 · 트레이드오프
- 블프 장을 목록에 남기고 기간으로 숨김: 기간이 이미 끝났고 장 세 개 + 숨은 하나는 점 · 이름 계산만 복잡해짐 → 뺌
- 엽서 넘김을 새 훅으로: 0393 탑승권 모션과 결을 맞추라는 요구 · 복제 금지 규칙 → `use-hero-deck` 재사용
- tablist 유지: 1차 axe 는 통과했지만 APG 캐러셀(작업서 2번)은 group + 점 단추 방식 → 바꿈 (e2e `hero-tab` testid 는 유지해 기존 테스트 깨짐 최소)

## 파일 계획
- apps/web/src/features/home/carousel/**
- apps/web/src/features/home/dec-sea/** (새 폴더)
- apps/web/src/features/home/hero/** (덱 · 칩 · 숫자 칸 재사용을 위한 일반화만 · 화면 그대로)
- apps/web/src/features/home/home.tsx
- apps/web/src/app/layout.tsx (첫 그림 전 기간 스크립트를 새 판정으로)
- apps/web/src/app/page.tsx (넘길 값이 늘면)
- packages/ui/src/tokens.css (새 토큰 `--hav-postcard-paper` 하나 · 사용자 지시 12-03)
- .changeset/*.md (운영 화면 변경 기록 한 줄)
- 테스트(test): apps/web/src/features/home/carousel/carousel.test.ts · apps/web/src/features/home/dec-sea/*.test.ts · packages/ui/src/lib/color/contrast.test.ts · apps/web/e2e/home-carousel.spec.ts · apps/web/e2e/home-sea.spec.ts(새) · apps/web/e2e/fixtures/** · .agents/e2e-map.json
- .agents/specs/0436-hero-sea/** · .agents/orchestration/TASKS.md

## 계획 밖 변경 이유
<!-- 경고가 뜬 파일과 이유: - path/to/file — 이유 -->
- apps/web/src/shared/facts/facts-card.tsx: C 장 숫자 칸 재사용 · testid prefix · aria-live 끄는 옵션 추가(기본값 그대로 · 기본 hero 변화 없음) · 접근성 7번(칸 전체 live 금지) 때문 (builder 알림 · lead 승인 12-03)
- apps/web/src/shared/trip/use-trip-switcher.ts: 검색 제안을 동남아 여섯 도시로 거르는 선택 인자 추가(기본 동작 그대로) · "제안은 여섯 도시만" 결정 때문 (builder 알림 12-03)

## 위험
- hero 높이 변화: 새 장이 지금 장보다 길면 아래 요소가 밀림 → 폭별 높이 상한(prd) 기능 테스트로 막음
- 기존 e2e(home-carousel · home-bf · a11y-first · tap-44 · focus-ring)가 장 구성 · tablist 역할에 기대고 있음 → test 가 먼저 고쳐 둠
- hero-passes.tsx 를 접근성 2차 PR 3 도 고침 → 이 작업이 먼저 머지 · 2차는 그 위에서
- 기간 스크립트 바꾸며 블프 판정과 섞이면 첫 그림 깜빡임 → 단위 테스트(경계 시각) · e2e 시각 고정

## 검증 계획
- 작업 종류: ③ 숫자 · 동작 · 새 조건 → 요구마다 기능 테스트
- 단위(test 먼저 · FAIL 확인): 장 순서 · 시간 · 기간 경계(12-31 23:58:59 / 23:59:00 KST) · 인라인 스크립트 판정 일치 · 동남아 행 계산(없는 통화 null) · 대비 토큰(울트라마린 위 글자 · 노랑)
- e2e(새로 쓰거나 고친 spec 만 로컬): 세 장 순서 · 숨은 장 inert/Tab 0 · 멈춤/재생 단추 이름 · 동작 · 움직임 줄이기 자동 넘김 꺼짐 · 점 단추 이름 · aria-current · 폭별 높이 상한 · 칩 누름 뒤 초점 칩 · 알림 한 줄 · "—" 낭독 "값 없음" · 기간 뒤 한 장
- 미리보기(test): axe `.tmp/a11y-audit/run.mjs` · 키보드 `.tmp/a11y-2nd/keys.mjs` · 1280 · 390 캡처 · 320~1600 넘침
- 판정: PR 최신 커밋 CI gate (verdict.md)

## 계획과 달라진 점
<!-- 구현하며 바뀐 결정과 이유 (끝나고 채움) -->
- C 엽서 묶음은 자동 넘김 없음(캐러셀 7초 넘김과 겹침 방지 · 시안대로) · 처음 방콕 · 고른 곳 배지 처음부터 · 검색 제안은 동남아 여섯 도시만 (builder 제안 · lead 확정 12-03)
- 블프 장이 빠져 page.tsx 의 관세청 customs 받기가 쓰이지 않음 · 블프 정리 작업 때 함께 지움(이번 범위 밖)
- 사용자 지시(12-03 · claude-desktop 경유): sea.css 노랑 → `var(--hav-accent)` · 엽서 종이 바탕 → 새 토큰 `--hav-postcard-paper` · 그 위 글자 대비 4.5 이상을 contrast.test.ts 에 · 날색 예외는 엽서 풍경 그림 색만
- A 제목 "물가는 한국의 절반." 은 작업서 고정 문구(받은 값으로 계산하지 않음) · 사용자 확인 필요 항목으로 PR 에 적음

## 단위 테스트 이름 (test 제안 · lead 확정 12-03)
- `dec-sea/sea-period.ts`: `SEA_END` · `isSeaPeriod(now)` · `heroOf(now): "sea" | "default"` · `heroScript()` · `HERO_ATTR = "data-hero"`
- `carousel/carousel.ts`: `SlideId = "card" | "board" | "sea"` · `SLIDES` · `SLIDE_MS` 각 7000
- `dec-sea/sea-places.ts`: `SEA_PLACES` `{ code, city, country(ISO3), currency | null }[]` 순서 BKK DAD DPS KUL CEB SIN · `SEA_CHIPS = ["방콕","다낭","세부","발리"]`
- `dec-sea/sea-view.ts`: `seaRows(rates, signals, levels, windowDays)` → `{ code, city, tenKValue, tenKUnit, price(한국 100 반올림), band }[]` · VND · PHP 는 값이 있어도 null (shared/facts `fxGiven` 규칙)
