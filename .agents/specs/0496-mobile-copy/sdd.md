# SDD — 어떻게

> 요구사항: [prd.md](prd.md) · 고칠 목록(지금 글 → 바꿀 글)은 메인 폴더 `.tmp/task-0496-mobile-copy.md` 에 페이지별로 있음 · 노선 시안: 메인 폴더 `.tmp/mockup-route-v1.png` (② · ④ 쪽) · 잰 결과: 메인 폴더 `.tmp/wrap-audit/` (scan.mjs · wraps.json · w320-*.png)

## 접근
- 글은 지금 있는 자리(문구 함수 · view 파일 · tsx 문자열)에서 바꿈 · 새 문구 파일 만들지 않음
- 꺾이는 짧은 요소(숫자 · 태그 · 링크 · 월 이름)는 whitespace-nowrap
- 꼬리 자료 출처: 한 줄 + "출처 전체" 링크(/about) · /about 에는 지금 목록 그대로
- 물가 노선(시안 ②): 탭 줄은 휴대폰 2 × 2 칸 · "기본" 표시 뺌 · 탭 메모 한 줄 · 카드는 퍼센트 문구에서 "한국보다" 뺌 · 하루 예산 라벨 하나
- 항공 창밖 계절: 휴대폰만 가로 막대(0493 홈 `year-bars` 의 휴대폰 모양 · 간격 · 최저 · 최고 표시) · 넓은 화면은 지금 세로 · 다시 보기 · 모션 줄이기 동작 그대로 · 막대 이름 "N월 지수 값"
- 항공 출발일 달력(추가 2 · 시안 메인 폴더 `.tmp/mockup-calendar-v1.png` · 덧씌운 코드 `.tmp/cal-mock/`): 640 미만만 CSS 로 7일 세로 목록 · 막대 길이 = 그 주 가장 비싼 날 대비(view 계산) · 색은 지금 tier 토큰 · 최저 노란 테두리 한 겹 · 고른 날 파란 테두리 같은 굵기 · 늘 7줄이라 높이 같음 · 비행기 표시 휴대폰 숨김 · 위 제목은 휴대폰 두 줄(작은 줄 + 큰 날짜) · 넓은 화면 한 줄 문장 그대로(작업서 '추가 2' 가 앞의 '도시 빼기'를 대신함)
- /about 기준 카드: 문단 → 카드마다 불릿 2~4개 · 지표 코드 · 제외 나라 같은 사실 유지

## 대안 · 트레이드오프
- 글자 크기를 줄여 한 줄에 넣기: 디자인 바꾸지 않는다는 요구와 어긋남
- 페이지별 PR 여러 개: 같은 규칙 · 같은 측정이라 PR 하나 · 커밋은 페이지별로 나눔

## 파일 계획
- lead: `.agents/specs/0496-mobile-copy/**`
- builder (글 · 배치)
  - 공통: `apps/web/src/shared/facts/facts.ts` · 꼬리(footer) 출처 · 링크를 그리는 파일들(`features/home/home-footer.tsx` · `features/flights/flights-page.tsx` · `features/currencies/browse/browse-layout.tsx` · `features/import-calc/**` · `features/about/about-page.tsx` · `app/error.tsx` · `app/not-found.tsx` 중 해당 줄)
  - 홈: `apps/web/src/features/home/timing/year-bars.tsx` · `features/home/destinations/**` · 홈 동남아 엽서 파일(`features/home/dec-sea/**`)
  - 통화: `apps/web/src/features/currencies/detail/{currency-detail.tsx,detail-faq.ts}` · `converter/converter.tsx` · `more/currency-more.tsx`
  - 물가: `apps/web/src/features/prices/{prices-copy.ts,common/price-text.ts,budget/**,route/**,bands/**,country/{next-cards.tsx,compare-list.tsx,country-page.tsx},side/**}`
  - 항공: `apps/web/src/features/flights/{flights-page.tsx,window/**,calendar/**}` (추가 2: airfare-calendar.tsx · airfare-calendar.css · airfare-view.ts)
  - 직구: `apps/web/src/app/calc/page.tsx` · `apps/web/src/features/import-calc/**` · `apps/web/src/shared/customs/rules.ts`
  - 소개: `apps/web/src/features/about/**`
  - `.changeset/mobile-copy.md` (`@hav/web` patch)
- test (기대 고침 · 새 테스트)
  - 문구 기대가 걸린 단위 · e2e (`prices-route.test.ts` · `word-cheap` spec · `flights-window.spec.ts` · `flights-window.test.ts` 등 실패하는 곳)
  - 항공 휴대폰 가로 막대 기대(막대 방향 · 이름 · 넓은 화면 세로)
  - 항공 달력 휴대폰 기대(세로 7줄 · 칩 숨김 · 한 줄 문장 · 제목 두 줄 · 높이 같음 · 넓은 화면 그대로)
  - `.agents/e2e-map.json` 줄(새 spec 이 있으면)

## 계획 밖 변경 이유
- `apps/web/src/shared/prices/route-tabs.ts`: 노선 탭 메모 문구가 여기 있음
- `apps/web/src/shared/airfare/airfare.ts`: 항공 요금 판 제목 · 설명 문구 함수가 여기 있음(도시 이름 뺌 · 인자 하나)
- `apps/web/src/shared/customs/rules.ts` · `customs-rate.ts`: 직구 선택지 · 어림 문구가 여기 있음
- `apps/web/src/app/error.tsx` · `not-found.tsx`: 꼬리 링크 글("출처 전체 · 판단 기준")을 같이 씀
- `apps/web/src/features/home/dec-sea/sea-value.tsx`: 동남아 엽서 "256바트" 한 줄 고정
- `apps/web/src/features/flights/window/window-months.css` (새): 휴대폰 가로 막대 모양(폭 조건 CSS)
- `apps/web/src/features/flights/calendar/airfare-motion.ts` · `use-airfare-calendar.ts`: 휴대폰 세로 달력은 비행기 · 띠 흘러가기 없이 바로 이동 · 쪽(7일) 넘김 상태
- `apps/web/src/shared/rate/freshness.ts` · `apps/web/src/shared/facts/facts-card.tsx`: 통화 신선도 문구 · 위치 글 한 줄 고정
- `apps/web/src/features/about/criteria.ts` · /about "자료 출처" 카드(8번째) 새로: 꼬리를 "출처 전체"로 줄여 /about 을 가리키는데 /about 에 출처 목록이 없었음 · 출처 표시를 잃지 않으려고 더함

## 위험
- 문구 기대가 여러 테스트에 흩어져 있음 → 푸시 전 훅(단위)이 막음 · builder 커밋 위에서 test 가 기대를 고쳐 함께 푸시
- 출처 · 사실을 빼면 검색 · AI 답변 품질이 떨어짐 → FAQ · /about 은 줄이기만 · 출처 전체는 /about
- nowrap 이 좁은 칸에서 넘침을 만들 수 있음 → 320 · 넓은 글꼴 넘침 검사
- 항공 막대를 휴대폰만 가로로 바꾸면 처음 그림 · 크기 바뀔 때 높이가 튈 수 있음 → CSS 폭 조건으로만 나눔(JS 판정 없음)
- 단어 규칙(쌈 · 비쌈 금지 · 0276) → 새 문구도 check 통과

## 검증 계획
- 작업 종류: 대부분 ① 보이는 글(새 테스트 없음 · 걸린 기대만 고침) · 항공 가로 막대는 ② 배치 + 막대 이름 → 휴대폰 · 넓은 화면 기대 고침
- 측정: 320 · 390 · 넓은 글꼴에서 `.tmp/wrap-audit/scan.mjs` 다시 (test · 미리보기)
- 로컬 e2e 는 고친 spec 만 · 전체 e2e 는 CI

## 계획과 달라진 점
- 항공 출발일 달력 휴대폰 정리(작업서 '추가 2')를 구현 중에 더함 · 사용자가 정한 안
