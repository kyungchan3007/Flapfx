# SDD — 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 통화 코드를 주소 경로로 받아 빌드 때 페이지를 만듦
  - app/prices/currency/[code]/page.tsx · dynamicParams=false · generateStaticParams = 여행 나라 표 통화 21개
  - 데이터 · 화면은 /prices 와 같은 PricePage · currency 값만 넘김
- PriceView 는 주소를 읽지 않고 props 로 currency 를 받음
  - useCurrencyParam(useSearchParams) 삭제 · Suspense 경계 · 대체 그림 삭제
  - /prices: currency 없음 → 전체 목록 · 서버 그림 그대로 이어받음
- 경로 함수 currencyPricesPath(code) 와 통화 목록 travelCurrencies() 를 한 곳에
  - 통화 상세 링크 · 새 라우트 · 사이트맵 · 워커가 같이 씀
- 옛 주소: 워커가 /prices?currency=<코드> 를 301
  - 여행 나라가 있는 통화 → /prices/currency/<코드> (대문자)
  - 그 밖 → /prices
  - currency 외의 쿼리(country 등)는 그대로 붙임
  - /prices 는 이미 run_worker_first 라 워커를 지남 · 설정 변경 없음
- 사이트맵에 통화 페이지 추가 (환율 기준일 있으면 그 날)
- 리뷰 수정
  - 자료 불러오기: features/prices/common/load-prices.ts · 실패 기록 이름을 인자로 받아 두 라우트가 씀
  - 조사: packages/shared/src/utils/josa.ts · exports "./josa" 경로 · 운영 쓰는 곳과 shared 안 쓰는 곳 모두 교체
  - currencyFilter 는 null = 전체 · 값은 대문자 통화 코드 · unknown 갈래 · UNKNOWN_NOTICE · parseCurrencyParam 삭제
- 버전 기록
  - .changeset 에 @hav/web minor · @hav/shared minor
  - 쓰는 쪽(web · api · admin · edge) 선언 "^0.0.0" → "*": "^0.0.0" 은 0.1.0 을 받지 못해 changesets 가 쓰는 쪽 번호까지 patch 로 올림
  - package-lock.json(보호) 함께 갱신 · 사용자 승인 · harness-approved 라벨 뒤

## 대안 · 트레이드오프
- 주소는 그대로 두고 페이지 준비 뒤 읽기: 걸러진 링크로 오면 여전히 한 번 교체 · 걸러진 화면이 HTML 에 없음 → 사용자 결정으로 정석 선택
- 옛 주소를 /prices 화면 안에서 넘기기: 화면이 한 번 그려진 뒤 이동 · 검색엔진에 301 이 아님 → 워커 301
- Cloudflare _redirects: 쿼리 값으로 나누기 어려움 · 정적 자산 앞이라 워커 판정과 겹침 → 쓰지 않음

## 파일 계획
- apps/web/src/app/prices/currency/[code]/page.tsx (새)
- apps/web/src/shared/prices/** (새: 경로 · 통화 목록 · 옛 주소 새 위치 · 단위 테스트)
- apps/web/src/features/prices/currency/** (새: 페이지 제목 · 설명 · 단위 테스트)
- apps/web/src/features/prices/price-page.tsx
- apps/web/src/features/prices/price-view.tsx
- apps/web/src/features/prices/bands/use-currency-param.ts (삭제)
- apps/web/src/features/prices/bands/currency-filter.ts (주석)
- apps/web/src/features/currencies/detail/currency-detail.tsx
- apps/web/src/app/sitemap.ts · apps/web/src/shared/seo/sitemap-entries.ts · 그 테스트
- apps/web/worker/** (옛 주소 301 · 테스트)
- apps/web/e2e/country-more-button.spec.ts · currency-switch.spec.ts · link-one.spec.ts · pages.spec.ts · prices-route.spec.ts
- apps/web/e2e/prices-currency-path.spec.ts (새)
- apps/web/src/checks/** (구조 검사 맞춤 필요하면)
- .changeset/*.md
- .agents/specs/0481-prices-currency-path/**
- 리뷰 수정
  - apps/web/src/features/prices/** (라우트 자료 불러오기 공통 함수 · currency-filter unknown 갈래 · UNKNOWN_NOTICE · parseCurrencyParam · price-view 안내 화면 삭제 · 조사 함수 교체 · 설명 긴 줄표)
  - apps/web/src/app/prices/page.tsx · apps/web/src/app/prices/currency/[code]/page.tsx (공통 함수 사용 · 설명 긴 줄표)
  - packages/shared/src/** (조사 도우미 하나 · exports 경로 · currency.ts 받침 판정 교체) · packages/shared/package.json (exports 줄 필요하면)
  - 위 코드의 단위 테스트 · 제목 · 설명을 검사하는 e2e 기대값
  - .changeset/*.md (@hav/shared 등급 필요하면 · 사용자 확인 대기)
- @hav/shared 버전 기록 (사용자 결정)
  - apps/web · apps/api · apps/admin · packages/edge 의 package.json ("@hav/shared" 선언을 "*" 로)
  - .changeset/shared-josa.md (@hav/shared minor) · .changeset/README.md (범용 패키지 기준 칸 · 언제 쓰나)
  - package-lock.json (보호 파일 · 사용자 승인 뒤)

## 계획 밖 변경 이유

## 위험
- 옛 링크 깨짐: 워커 301 로 막음 · 워커 단위 테스트
- e2e 서버(serve.mjs)는 워커를 안 거침 → 옛 주소 이동은 e2e 가 아닌 워커 테스트로 검사
- 나라 경로 /prices/[code] 와 겹침: 고정 구간 currency 가 동적 구간보다 우선 · 나라 코드에 CURRENCY 없음
- 빌드 페이지 21개 증가: 빌드 시간 · API 읽기 (같은 응답 캐시)

## 검증 계획
- 단위: 경로 함수 · 통화 목록 · 워커 301 · 사이트맵 항목
- e2e 새 spec (넓은 화면 · 휴대폰)
  - /prices 준비 전 잡은 노선 · 세 칸 목록 요소가 준비 뒤에도 문서에 붙어 있음
  - /prices/currency/EUR: 안내 · 전체 보기 · 그 통화 나라만 · 자바스크립트 꺼도 같음
  - 없는 통화 /prices/currency/ZZZ → 404
  - 나라 페이지 /prices/JPN 그대로
- 기존 e2e 14곳 새 경로로
- 로컬: 바꾼 spec 만 · 부하(동시 12) 반복 · CPU 느리게
- main PR 전체 e2e
- 리뷰 수정 · 버전 기록: 단위 테스트 기대값 정리 · npx changeset status 로 shared 0.1.0 · web 1.9.0 만 오르는지

## 계획과 달라진 점
- 경로 함수를 features/prices 대신 src/shared/prices 에: 통화 상세 · 워커 · 사이트맵이 함께 써서 공통 (2곳 이상은 공통 규칙)
- 제목 · 설명은 물가 기능(currency-meta) · 조사 함수 objectJosa 를 currency-filter 에서 내보내 함께 씀
- 모르는 통화 e2e("거르지 않고 전체 + 안내")는 404 확인으로 바꿈 · 옛 주소 이동은 워커 테스트
- 버전 기록 @hav/web minor (새 페이지 추가 · 사용자 확인 대기)
- e2e 연결표(.agents/e2e-map.json)에 새 spec 한 줄 추가: 연결표에 없는 spec 은 하네스 테스트 실패
- 리뷰 수정: 같은 받침 판정이 통화 상세 질문(features/currencies/detail/currency-faq.ts) · 나라 페이지(country-view.ts) · packages/shared airfare.ts 에도 있어 함께 @hav/shared/josa 로 교체 (currency-faq.ts 는 파일 계획 밖 · 판정을 한 곳에 모으는 목표에 따라 함께 교체)
- 리뷰 수정: 자료 불러오기 공통 함수는 features/prices/common/load-prices.ts · 실패 기록 이름을 인자로
- 리뷰 수정: @hav/shared minor 기록 (exports "./josa" 추가 · 기존 사용법 그대로 · 화면 글 변화 없음 · 사용자 확인 대기)
- @hav/shared 버전 기록: 쓰는 쪽 4곳의 선언 "*" 변경은 아직 안 함 · package-lock.json(보호 파일)이 함께 바뀌어 사용자 승인 대기 · 기준표 · sdd 를 먼저 반영
- 승인 뒤 lock 에는 workspace version 2줄(api 1.0.0 → 1.0.1 · web 1.8.1 → 1.8.3)도 같이 맞춰짐: 커밋된 lock 이 package.json 번호보다 뒤처져 있어 npm 이 다시 씀
