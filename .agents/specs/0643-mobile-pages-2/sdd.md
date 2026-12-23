# SDD — 어떻게

> 요구사항: [prd.md](prd.md) · 이름과 값은 이 문서로 고정 (test 가 먼저 씀)
> 시안: 메인 폴더 `.tmp/mock-1224/` 의 `new-{usd,prices,calc}.png` · `직구-결과줄-시안.png` (모양 참고 · 코드는 옮기지 않음)

## 접근
- 0642 와 같은 방식: 접는 칸에 `data-phone-fold`, 질문 바로 위(없으면 본문 끝)에 `MoreSection` · `MoreRow`
- 시트 안은 같은 내용을 `inSheet` 로 한 번 더 그림. inSheet 면 구역 제목 · 눈썹 글 · 정해진 id · 시트를 여는 단추를 그리지 않음. 입력에 id 가 꼭 필요하면 시트용으로 다르게 (label · 오류 · 안내 연결 유지)
- 폭 나누기는 CSS 만. 새 폭 숫자 · 색 값 없음. 새 공통 부품 없음(부품 수 18 그대로)

### 1. 주소로 시트 열기 `apps/web/src/shared/more/`
- `MoreRow` 에 선택값 `hash?: string`. 새 훅 `use-more-hash.ts`: 휴대폰 폭이고 `location.hash` 가 같으면 시트를 엶 (처음 들어올 때 · hashchange)
- 이미 같은 hash 인 링크를 다시 눌러도 열려야 함. 닫으면 hash 를 `history.replaceState` 로 지움(주소의 나머지는 그대로)
- 640 이상은 지금처럼 그 자리로 스크롤

### 2. 통화 상세
- 접는 칸: 환전 카드(converter-card 를 감싼 칸) · 1년 흐름(감싼 SwitchFade 의 mt-12 까지) · 지표(감싼 mt-12 까지) · 둘러보기 표
- 남는 것: 검색 · 칩 · 머리 · 한 줄 답 · RangeCard · "다른 나라 통화 보기" 버튼 · 나라 물가 링크 · 질문
- 줄 (자료가 있는 것만)
  - `converter` "실제로 바꿀 때" · "금액을 넣으면 원화로 계산" → Converter inSheet
  - `year` "1년 흐름" · "기간별 환율 그래프" → PeriodChart inSheet (기간 알약 포함). history 가 없으면 줄 없음 · 안내 글은 접지 않음
  - `drivers` "환율과 함께 보는 지표" · "금리 · 경상수지 · 물가" → 카드 네 장을 차례로(제목 + `FxSheetBody`). 시트를 여는 목록(`fxd-list`)은 그리지 않음. 달러만 · `view.failed` 면 줄 없이 지금 구역을 접지 않음
  - `browse` "다른 통화 둘러보기" · `${items.length}개 통화 비교` → CurrencyTable 전체(brief 아님 · "모두 보기" 단추 없음)
- 환전 상태를 본문과 시트가 함께 씀: 새 `converter/converter-provider.tsx` 가 `useConverter` 를 갖고 Converter 는 읽기만. 통화를 바꾸면 지금처럼 새로 시작하고 글자판 굴림(switch-memory)도 그대로
- 둘러보기 시트에서 통화를 누르면 먼저 시트를 닫고(잠금 해제) 지금의 전환을 함. `useChipSheet` 의 choose 와 같은 차례
- 오늘 환율이 없는 화면(rate 없음): 더 보기 묶음 없음 · 둘러보기 표는 접지 않음

### 3. 여행 물가
- 접는 칸: 예산 카드(감싼 칸) · 세 칸 목록(PriceBands). 걸러 보기 안내(price-filter) · "물가 자료 미제공" 목록 · 빈 상태 글은 접지 않음
- 줄
  - `budget` "여행 하루 예산" · "나라 · 일수로 계산" · hash `budget` → 예산 카드 안쪽
  - `bands` "싼 곳 · 비슷한 곳 · 비싼 곳" · "한국 물가 = 100 기준으로 나눔" → 세 칸을 모두 펼친 목록(`unfolded` · "나라 더 보기" 단추 없음)
- 예산 상태를 함께 씀: 새 `budget/budget-provider.tsx` 가 `useBudgetPlanner` 를 가짐. 나라 상세가 쓰는 BudgetPlanner 는 지금 그대로 동작
- `bands` 시트의 나라 링크는 나라 페이지로 바로 감(사이드 시트를 열지 않음). inSheet 에서 onLink 를 부르지 않음
- 노선의 "자세히 보기"는 지금처럼 나라 시트를 엶. 접힌 목록 링크는 화면에 없으므로 `linkOf` 는 보이는 링크만 돌려주고, 없으면 처음 누른 단추로 초점이 돌아감. ‹ › 순서(domOrder)는 접혀 있어도 지금 그대로
- 파랑 첫 면: 카드가 걸치던 아래 여백(pb-32) · 아래 구역 위 여백(pt-14)을 max-sm 에서 각각 24px

### 4. 직구 계산
- 결과 줄(`calc-summary`): 지금 `<p>` 를 `<button>` 으로. testid · 모양 · 높이(56px) 그대로 + 오른쪽에 "결과 보기" 밑줄 글
  - `sticky top-(--hav-nav-h) z-30`, 640 이상 숨김. 메뉴와 틈 없음
  - aria-haspopup="dialog" · aria-expanded · 낭독 이름은 보이는 글 그대로(금액 글 + "결과 보기")
  - 긴 글은 줄 안에서 말줄임, "결과 보기"는 잘리지 않음. 270px 에서도 높이 그대로
  - 부모에 overflow 가 있으면 붙지 않음 → 붙는 범위는 입력 폼을 감싼 칸
  - max-sm 의 입력 칸에 위쪽 scroll-margin(메뉴 + 결과 줄 높이)을 줘 Tab 이동 때 줄 뒤에 숨지 않게
- 결과 시트: `useChipSheet` + `DetailSheet`(id `calc-result-sheet` · 제목 "계산 결과") → `CalcResult inSheet`
  - 담는 것: 면세 여부 · 금액 · 한도 막대 · 남은 금액 · 내역 · 모두 합쳐 예상 · 아래 두 링크 · 안내 글
  - 높이 맞춤용 숨긴 층은 그리지 않음 (시트를 연 채 값이 바뀌지 않음)
  - "이번 주 과세환율 보기"(#customs)는 결과 시트를 먼저 닫고 수입물가 시트를 엶
  - 낭독 알림(`calc-announce`)은 본문에 하나만
- 본문의 결과 카드(`calc-result`): data-phone-fold
- 더 정확하게: 세 번째 fieldset 과 그 위 선에 data-phone-fold
- 줄
  - `detail` "더 정확하게 (선택)" · "국제 배송비 · 관세율" → 같은 두 칸. 상태는 이미 calc-page 의 form 이 가짐
  - `import` "수입물가와 환율" · `${N}월 지수와 환율` (N = 실제 가장 최근 지수의 달) · hash `customs` → ImportPriceSection + CustomsSection inSheet. 지수가 없고 과세환율만 있으면 설명은 "이번 주 과세환율". 둘 다 없으면 접지 않고 줄도 없음
- 환율을 못 받은 화면(hasRates 아님): 결과 줄 · `detail` 줄 없음 · 지금 안내 그대로. 안내의 #customs 링크도 1번 방식으로 열림
- 자바스크립트가 꺼진 휴대폰: 결과 카드와 접은 칸이 모두 보임 · "결과 보기" 글은 숨김

### 5. 여백 (max-sm 만)
- 칸 사이는 24px 이하. 이웃한 두 칸의 여백이 더해져 24px 을 넘지 않게 한쪽만 둠
- 통화 상세 grid gap-8 · mt-8 · mt-12 · 바닥 pb-24 · 여행 물가 pb-10 · 직구 mt-[4.5rem] · pb-10

## 대안 · 트레이드오프
- 결과 카드를 시트로 옮기기: 서버 HTML 에서 빠지고 640 이상과 갈라짐 → 한 번 더 그림
- 결과 줄을 화면 아래에 붙이기: 탭 바와 겹치고 키보드에 가려짐 → 메뉴 아래
- 시트마다 입력 상태를 따로 두기: 닫으면 넣은 값이 사라짐 → 위에서 함께 가짐
- hash 처리를 각 화면에 두기: 두 화면이 같은 일을 함 → MoreRow 선택값

## 파일 계획
- apps/web/src/shared/more/**
- apps/web/src/features/currencies/** (chips · search · switch 는 꼭 필요할 때만)
- apps/web/src/features/prices/**
- apps/web/src/features/import-calc/**
- .changeset/0643-mobile-pages.md (@hav/web minor)
- 테스트(test): apps/web/src/checks/** · 소스 옆 *.test.ts · storybook/web/stories/** · apps/web/e2e/** · apps/web/e2e-responsive/**
- .agents/specs/0643-mobile-pages-2/**

## 계획 밖 변경 이유
- `apps/web/src/shared/sheet/detail-sheet.tsx`: 초점 받을 것이 없는 시트를 키보드로 스크롤할 수 있게 공통 스크롤 칸에 초점과 이름을 줌
- `apps/web/src/shared/sheet/phone.ts`(새) · `use-chip-sheet.ts`: 휴대폰 폭 기준(`PHONE`)을 주소로 열기 훅이 같이 쓰도록 "use client" 없는 상수 파일로 옮김

## 위험
- `/prices/[나라]` 가 BudgetPlanner 를 같이 씀 → 접기 표시는 부품이 아니라 price-page 의 감싼 칸에
- 통화를 바꾸면 상세만 바뀌고 틀은 남음 → 시트가 열린 채 화면이 바뀌면 스크롤 잠금이 남을 수 있음
- 전환 움직임(국기 날아가기 · 환율 자리로 스크롤)이 접힌 표 · 카드의 자리를 재면 0 이 됨 → 휴대폰에서 확인
- 시트 안 그래프 · 카운트업은 "화면에 들어오면" 시작 → 시트가 올라오는 중에도 끝 상태까지 가는지
- 결과 줄이 z-30 이라 메뉴(50) · 탭 바(46) · 시트(70) 아래. 통화 고르기 상자와 겹치는 순서 확인
- 보호 파일(code-style-baseline.json · harness.test.mjs)을 바꿔야 하면 멈추고 lead 에게

## 검증 계획
- 작업 종류: 숫자 · 동작 (새 동작마다 기능 테스트)
- 단위: 줄 목록을 만드는 순수 함수(자료 없음 · 일부 · 모두 · 달러와 다른 통화) · import 줄 설명의 달 · hash 판정
- 스토리북 스토리 (web · 270 · 390 · 639 / 640 · 1280)
  - 화면마다: 보이는 칸 · 접힌 칸 · 줄 이름 · 시트 열기 닫기 · 초점 · 높이 · scrollY · 같은 id 없음 · 접근성
  - 통화 상세: 금액을 넣고 닫았다 열어도 그대로 · 시트에서 통화를 고르면 닫히고 잠금이 풀림 · 지표 시트에 시트를 여는 단추 없음 · 달러 아닌 통화 · 환율 없음 · 1년 기록 없음
  - 여행 물가: 예산 값 유지 · 노선 "자세히 보기" 시트를 ‹ › 로 옮긴 뒤 닫아도 초점이 body 로 가지 않음 · 목록 시트의 링크는 이동 · 통화별 화면 · #budget
  - 직구 계산: 결과 줄이 메뉴 아래 틈 0px 로 붙음 · 값 · 관세율을 바꾸면 줄 글이 바뀜 · 오류 · 빈 값 · 긴 금액에서도 줄 높이 그대로 · 결과 시트 내용이 본문 카드와 같은 값 · #customs(결과 시트 안에서 눌렀을 때 포함) · 환율 없음
  - 문서 길이 2.8장 이하 · 칸 사이 여백 24px 이하 (이웃한 칸 모두)
  - 서버 HTML(renderToStaticMarkup)에 접은 칸의 글
- 깨질 것으로 보이는 기존 테스트: 휴대폰 폭에서 환전 · 1년 흐름 · 지표 · 둘러보기 · 예산 · 물가 목록 · 결과 카드를 보던 스토리와 e2e · `calc-blue.test.ts` 의 `<p … calc-summary>` 찾기. 지우지 말고 시트 안에서 보게 옮김. 640 이상 기대는 그대로
- e2e 는 새로 쓰지 않음 · 고친 spec 만 로컬에서
- 미리보기 390 · 270 · 1280 확인과 시안 비교 캡처 (test)
- 읽기 · 찾기 · CI 로그는 자리 서브에이전트

## 계획과 달라진 점
- 공통 시트 제목은 319 이하에서만 1rem (270 에서 한 줄)
- 수입물가 카드 "전달보다" 줄의 "진행 중"은 639 이하에서 숨김 (바로 위 이름 줄에 있음)
- 직구 첫 면 "제목 글 아래끝 ↔ 결과 줄" 42px 은 앞선 사용자 결정(12-08 · calc/fold 스토리)이라 24px 기준의 예외
- 통화 상세 둘러보기 표를 통째로 접게 되어 닿을 수 없게 된 "앞 5줄 + 모두 보기" 코드(단추 · 접기 CSS · 사이드바를 여는 통로)를 지움
- 같은 화면을 가리키는 `#` 링크를 휴대폰에서 누르면 주소에 `#` 을 붙이지 않고 바로 시트를 엶 (Next `Link` 는 `hashchange` 를 내지 않음)
- 결과 시트 안 "이번 주 과세환율 보기"는 640 이상으로 넓어진 경우처럼 칸이 보이면 그리로 스크롤

## 커밋 경고 판단
- 같은 className 경고(`mt-1 text-note` 등): 기존 화면의 반복이고 새 공통 부품을 만들지 않는 작업이라 그대로 둠
