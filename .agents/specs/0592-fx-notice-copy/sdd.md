# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 출처별 문구는 순수 함수 한 곳 `apps/web/src/shared/rate/notice.ts` (세 화면이 씀 · 2곳 이상은 공통)
  - `noticeDate(date)`: `YYYY-MM-DD` → `MM-DD` (받은 기준일 그대로 · 주말이면 그 금요일 값이 이미 들어 있음)
  - `noticeBasis(rate)`: ② 용 "12-16 오전 고시" · "12-16 한국은행 ECOS" · "12-16" (ECOS 에 고시 쓰지 않음 · 사용자 결정)
  - `noticeSourceLine(rate)`: ③ 출처 줄 "12-16 오전 고시" · "12-16" · "12-16" (매매기준율 뺌 · 뒤의 출처 이름은 지금처럼 SOURCE_NAME)
  - `noticeCardLine(source)`: ④ "오전 고시 환율 · 실시간 시세 미반영" · "한국은행 환율 · …" · "공개 환율 · …"
  - `NOT_LIVE = "실시간 시세 미반영"`
  - 날짜 · 출처는 화면에 이미 있는 `rate.date` · `rate.source` 만 (지어내지 않음)
- ② `features/currencies/detail/currency-faq.ts` label 만 바꿈 (줄 높이 그대로)
- ③ `features/currencies/converter/converter.tsx` 출처 줄 글자 + 송금 줄 아래 `<p>` 한 줄 (aria-hidden 없음 · text-note 그대로)
- ④ `features/home/dec-sea/` 카드 신호 아래 한 줄
  - 카드 행 자료(`sea-view.ts` SeaRow)에 그 통화 출처를 더해 tsx 는 그리기만
  - 시안 캡처(.tmp/mock-1216-notice/)의 카드와 같은 자리 · 글자 색은 기존 보조 글 색
- docs/domain/fx.md FX-01 에 한 줄: 화면 기준 표시는 출처별 고시 문구 + 실시간 시세 미반영

## 파일 계획
- builder
  - apps/web/src/shared/rate/notice.ts (새)
  - apps/web/src/features/currencies/detail/currency-faq.ts
  - apps/web/src/features/currencies/converter/converter.tsx
  - apps/web/src/features/home/dec-sea/sea-view.ts
  - apps/web/src/features/home/dec-sea/sea-postcards.tsx 또는 sea-board.tsx (시안 4번 카드 쪽)
  - docs/domain/fx.md
  - .changeset/*.md (`"@hav/web": patch` · 방문자용 한 줄)
- test
  - apps/web/src/shared/rate/notice.test.ts (새 · 출처 셋 · 날짜 MM-DD)
  - 옛 문구를 기대하는 기존 테스트 · 스토리 (currency-faq.test.ts · converter · sea 쪽 · 스토리)
  - apps/web/src/checks/role-boundary 류가 shared/rate 파일 목록을 고정하면 함께

## 위험
- 휴대폰 270 폭에서 ④ · ③ 새 줄 넘침 → 한 줄 확인 · 넘치면 사용자 질문
- ③ ④ 높이가 새 줄만큼 늘어남 (입력 · 클릭으로 움직이지는 않음)
- 홈 카드 출처를 못 받으면 문구 줄 없음 (지어내지 않음)

## 검증 계획
- 작업 종류: 문구 ① + 출처별 분기 ③ · 문구만 바뀌는 곳은 새 테스트 없음 (#348)
- 테스트 위치: 단위(notice.test.ts) · 옛 문구 고침 · 따로 Playwright 스크립트 없음
- 로컬: 새로 쓰거나 고친 테스트 · typecheck · lint · 전체는 CI
- 미리보기: /currencies/USD · /currencies/VND · 홈

## 계획과 달라진 점
- ④ 카드는 `FactsCard` 라 파일 계획에 더함: `shared/facts/facts-card.tsx` · `facts.css`(줄 자리) · `dec-sea` 의 `sea-detail.ts` · `use-sea-ask.ts` · `sea-ask.tsx` · `sea-card-hero.tsx` · `hero/hero-pick-facts.tsx`(칸 값 전달) · 엽서(`sea-postcards.tsx`)는 그대로

## 계획 밖 변경 이유
- apps/web/src/features/currencies/detail/detail-faq.ts: 한 줄 답에 넘기는 환율에 `source` 를 더함 (빠지면 통화 상세 전체 오류)
