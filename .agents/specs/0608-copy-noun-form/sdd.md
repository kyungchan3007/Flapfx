# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 화면에 보이는 문자열만 바꿈 · 변수 이름 · 주석 · 로직은 그대로
- 문구를 기대하는 기존 테스트 기대값은 test 가 같은 PR 에서 고침 (새 테스트 없음)
- 작업서 목록 밖 후보는 builder 가 하나씩 보고 "방문자에게 보이는 문자열 + 같은 규칙"일 때만 바꿈 · 아래 "목록 밖에서 더한 곳"에 적음
  - lead 가 찾은 후보(주석 섞임): app/currencies/[code]/page.tsx · app/flights/page.tsx · home/destinations/destination-table.tsx · prices/price-view.tsx · prices/bands/price-bands.tsx · currencies/browse/rate-table.ts · flights/flights-copy.ts · fx-drivers-view.ts:210 · flow.ts:118 · 160 · travel.ts:134 · packages/shared/src/client/api.ts · packages/ui feedback/data-empty.tsx
  - 범위 밖으로 남길 것: currency-faq.ts · 나라 화면 FAQ 질문 · 답 · 인트로 말풍선 · 계산기 입력 안내 · 블프 제목 · 신호 이름 "싼 편 / 비싼 편" · 평서문 · travel.ts 의 "20% 비쌈 · 48% 쌈" 류

## 바꿀 문구
### 1. 이용 기준 카드 (apps/web/src/features/about/criteria.ts)
- 평일 낮 12시에 받음 → 평일 낮 12시 수신
- 못 받으면 13시 30분 · 15시에 다시 받음 → 수신 실패 시 13시 30분 · 15시 재시도
- 그 사이는 보통 · 앞으로를 예측하지 않음 → 그 사이는 보통 · 미래 예측 아닌 현재 위치
- 100보다 작으면 한국보다 물가가 낮음 → 100 미만이면 한국보다 낮은 물가
- 인천 출발 · 1주 뒤 돌아오는 왕복 최저가 · 출발일마다 → 인천 출발 · 1주 체류 왕복 최저가 · 출발일마다
- 받은 날의 가격이라 결제 가격과 다를 수 있음 → 수집일 기준 가격 · 결제 가격과 차이 가능
- AI · 검색 봇 방문과 AI 서비스에서 넘어온 방문만 날짜별 횟수로 셈 → (앞 그대로) 날짜별 횟수 집계
- 쿠키를 쓰지 않음 → 쿠키 미사용
- 개인 정보는 저장하지 않음 → 개인 정보 미저장

### 2. 아님 · 같음 · 돌아옴
- 예측 아님 → 예측 제외: app/opengraph-image.tsx · currencies/page-data/describe.ts("(예측 제외)") · app/design/page.tsx 툴팁
- 예측 · 투자 조언 아님 → 예측 · 투자 조언 제외: currencies/browse/browse-layout.tsx · home/destinations/destinations-section.tsx
- 원인 단정 아님 → 원인 단정 제외: currencies/fx-drivers/fx-drivers.tsx
- ~와 거의 같음 → ~와 비슷한 수준: prices/country/country-view.ts(diffText) · packages/shared/src/domain/travel.ts("비슷한 수준")
- 평균과 같음 → 평균 수준: intro/state/flow.ts 의 cell 만 (line 문장 "평균과 같습니다" 그대로)
- 달력 이름표 돌아옴 → 귀국: flights/calendar/airfare-calendar.tsx

### 3. 빈 값 표시 (뜻마다 한 단어)
- 자료 없음 · 값 없음 · 데이터 없음 · (cell) 없음 → 자료 미제공
  - packages/ui/src/components/feedback/empty-state.tsx 기본 제목 · home/dec-sea/sea-copy.ts · prices/country/next-card-view.ts(big) · prices/country/country-view.ts · fx-drivers-view.ts("값 없음" 두 곳) · intro/state/use-intro.ts · flow.ts("데이터 없음" · cell "없음")
- 환율 없음 → 환율 미제공: flow.ts 네 곳
- 판정 없음 · 신호 없음 → 판정 전: use-intro.ts · flow.ts · home/common/destinations.ts
- 받지 못함 · 받은 값 없음 → 미수신: fx-drivers-view.ts (LOST 포함 세 곳)
- 평서문("물가 데이터는 아직 없습니다")은 그대로

### 4. 계산 결과 줄
- 면세 한도 넘음 · 관세율을 넣으면 합계 → 면세 한도 초과 · 관세율 입력 시 합계: import-calc/calculator/calc-copy.ts
- 면세 한도 안 · 세금 없음 → 면세 한도 이내 · 세금 0원: calc-copy.ts
- 한도까지 $N 남음 → 한도까지 잔여 $N: home/blackfriday/bf-calc.ts (judge)
- N만 원 남음 / 모자람 → 잔여 N만 원 / 부족 N만 원: budget/budget-rank.ts (rest · 낱말이 숫자 앞)

## 목록 밖에서 더한 곳
<!-- builder: 파일:줄 · 옛 문구 → 새 문구 -->
- apps/web/src/features/prices/price-view.tsx:48 · 물가 자료 없음 → 물가 자료 미제공
- apps/web/src/features/prices/bands/price-bands.tsx:54 · 신호 없음 → 판정 전
- apps/web/src/features/flights/flights-copy.ts:36 · 작년 값 없음 → 작년 자료 미제공
- apps/web/src/features/import-calc/calculator/calc-result.tsx:73 · 면세 한도 안 ($N) → 면세 한도 이내 ($N) (넓은 화면 결과 도장 · e2e calc-roll 이 잡음)
- apps/web/src/features/import-calc/calculator/calc-result.tsx:71 · 면세 한도 $N 넘음 · 세금 붙음 → 면세 한도 $N 초과 · 세금 붙음
- 후보 중 보이는 문자열이 없어 안 바꾼 곳: app/currencies/[code]/page.tsx · app/flights/page.tsx · destination-table.tsx · rate-table.ts · packages/shared/src/client/api.ts · data-empty.tsx (주석만)
- 안 바꾼 곳: next-card-view.ts "이 나라 통화의 오늘 환율을 받지 못했습니다" · fx-drivers-view.ts "자료를 받지 못했습니다" (문장 · 평서문 규칙) · flow.ts 주석의 옛 낱말

## 파일 계획
- apps/web/src/features/about/criteria.ts
- apps/web/src/app/opengraph-image.tsx · apps/web/src/app/design/page.tsx
- apps/web/src/features/currencies/** (describe.ts · browse-layout.tsx · fx-drivers.tsx · fx-drivers-view.ts 등)
- apps/web/src/features/home/** (destinations-section.tsx · sea-copy.ts · common/destinations.ts · blackfriday/bf-calc.ts 등)
- apps/web/src/features/prices/** (country-view.ts · next-card-view.ts 등)
- apps/web/src/features/intro/state/flow.ts · use-intro.ts
- apps/web/src/features/flights/** (airfare-calendar.tsx 등)
- apps/web/src/features/import-calc/calculator/calc-copy.ts
- apps/web/src/features/budget/budget-rank.ts
- apps/web/src/app/** (목록 밖 후보 중 방문자에게 보이는 것)
- packages/ui/src/components/feedback/empty-state.tsx · data-empty.tsx
- packages/shared/src/domain/travel.ts · packages/shared/src/client/api.ts (보이는 문구일 때만)
- 문구 기대 테스트: apps/web/src/**/*.test.ts(x) · packages/**/*.test.ts · apps/web/e2e/** · apps/web/e2e-responsive/** · storybook/** · e2e fixture
- .changeset/copy-noun-form-0608.md (등급 확인 뒤)
- .agents/specs/0608-copy-noun-form/**

## 계획 밖 변경 이유

## 위험
- 새 문구가 길어져 휴대폰 폭(390 · 270)에서 두 줄이 됨 → test 가 미리보기 390 확인 · 270 은 넘침 검사(resp-audit)가 CI 에서 돎
  - 길어지는 곳: 이용 기준 "미래 예측 아닌 현재 위치" · 계산 결과 "관세율 입력 시 합계" · 빈 값 "자료 미제공"(3→5글자)
- 공용 패키지(@hav/ui 빈 상태 기본 제목 · @hav/shared travel.ts) 문구가 어드민 화면에도 보임 → 어드민도 같은 문구로 바뀜 · 범위 안으로 봄
- 문구로 요소를 찾는 e2e(getByText) 가 깨짐 → test 가 같은 PR 에서 기대값 고침
- 같은 낱말이 주석 · 변수에도 있음 → 문자열만 바꿈

## 검증 계획
- 작업 종류: 문구 바꾸기 → 새 테스트를 쓰지 않음 (team.md "새 테스트를 쓸지")
- 테스트 위치: 해당 없음 · 문구를 기대하는 기존 단위 · 스토리 · e2e · fixture 의 기대값만 새 문구로 고침
- 로컬: 고친 테스트 파일만 · 전체는 CI
- 미리보기 1280 · 390 확인 (바뀐 문구가 보이는 화면: 소개 · 통화 · 나라 물가 · 항공권 달력 · 계산기 · 예산 · 홈)
- 리뷰: 문구만 바꾼 PR 이라 review 건너뜀 (team.md "review" 절 · 작업서는 리뷰를 적었으나 team.md 를 따름)

## 허점
-
