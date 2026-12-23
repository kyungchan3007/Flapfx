# SDD — 어떻게

> 요구사항: [prd.md](prd.md) · 이름과 값은 이 문서로 고정 (test 가 먼저 씀)
> 시안: 메인 폴더 `.tmp/mock-1224/` 의 `new-{home,flights,budget}.png` · `mock.js` (무엇을 접는지 참고 · 코드는 옮기지 않음)

## 접근
- 접는 칸에 `data-phone-fold`, 자주 묻는 질문 바로 위(없으면 본문 끝)에 `MoreSection` · `MoreRow` (0641 부품 그대로)
- 시트 안은 같은 내용을 `inSheet` 로 한 번 더 그림. inSheet 일 때: 구역 제목 · 눈썹 글 · 정해진 id · 시트를 여는 단추를 그리지 않음 (시트 제목이 대신함)

### 1. 홈
- `home.tsx`: DestinationsSection 다음에 MoreSection (좌우 여백은 본문과 같게)
  - 줄 하나: id `year` · "항공료가 싼 달" · 설명 `12달 지수 · 도시 N곳` (N = 실제 순위의 도시 수 · 순위가 없으면 "12달 지수"). timing 이 ready 가 아니면 묶음 없음
- `YearBars`: 구역에 data-phone-fold · `inSheet` 면 막대 · 범례 · 안내 · 도시 순위 + "항공료 그래프 자세히" 링크만
- `DestinationTable`: 셋째 줄부터 data-phone-fold. 보이는 마지막 줄 아래 선 없음. 알약(접힌 요약)이 말하는 곳 수와 펼친 줄 수가 휴대폰에서 어긋나지 않게 함
- 첫 장: 엽서 묶음(`.sc-stack`)과 기본 장의 탑승권 묶음(HeroPasses)을 max-sm 에서 숨김. 고른 도시 카드가 같은 값을 이미 보여 줌. 화면 높이는 지금처럼 가장 긴 장이 정함(잘라내지 않음)
  - 안내판 장이 카드 장보다 길어 빈 자리가 크게 남으면 값(px)과 함께 lead 에게 알림

### 2. 여행 타이밍
- 접는 칸: `window-section` · `.af-top` · `.af-facts` · `flights-back`
- 달력 상태를 본문과 시트가 함께 씀: 새 `calendar/airfare-provider.tsx` 가 고른 도시 · 고른 날을 갖고 FlightsPage 의 main 을 감쌈. 항공권 자료가 없으면 감싸기만 하고 줄은 없음
- 줄 (자료가 있는 것만)
  - `window` "달마다 항공료 지수" · "12달 지수 비교" → WindowMonths inSheet: 창밖 그림 · 고른 달 + 12달 막대 전부 (12달 모두 보기 단추 없음)
  - `days` "출발일별 가격" · "이번 주 날짜별 최저가" → 고른 날 머리 · 날짜 띠 · 범례. 새 `calendar/airfare-days.tsx` 로 떼어 본문과 시트가 함께 씀. 움직임(airfare-motion)은 그 루트 안에서만 찾게 하고, 탑승권 · 요일 막대가 루트에 없어도 동작
  - `week` "가장 싼 요일" · "요일별 평균 · 최대 차이" → 요일 · 차이 두 항목 + 요일별 막대 (요일별 보기 단추 없음)
  - `yoy` "작년과 비교" · "항공료 · 단체여행 · 환율" → 지표 목록 + 최고 · 최저 내용 (PeakSheet 의 안쪽을 `PeakBody` 로 떼어 바로 보임)
- 받기 실패(failed)면 flights-back 을 접지 않음 (안내가 보여야 함)
- 지금 있는 휴대폰용 시트 단추(12달 모두 보기 · 요일별 보기 · 최고 · 최저 보기)는 접힌 칸 안에 남지 않게 지움. 640 이상에서 쓰는 것이 있으면 그대로

- 270px 에서 지금도 있는 증상을 함께 고침: 제목 보드(flights-hero 의 글자판) 글자가 겹침 · "항공료 · 단체여행 지수 (2020 = 100)" 가 두 줄. 글자판은 칸 폭에 맞춰 글자를 줄이고 설명은 한 줄로. 공통 글자판(@hav/ui)을 고쳐야 하면 멈추고 lead 에게

### 3. 예산 여행지
- 여섯째 줄부터와 나눔 줄(`budget-sep`)에 data-phone-fold. 순서는 지금 그대로(예산 안 → 밖)
- 줄 하나: id `all` · `${rows.length}곳 모두 보기` · "예산 안 · 예산을 넘는 곳까지" → 같은 목록 전체(나눔 줄 포함). 5곳 이하면 줄 없음. 목록은 새 `budget-list.tsx` 로 떼어 함께 씀
- 시트를 연 채 값이 바뀌는 일은 없음(뒤가 막힘)

### 4. 여백 (max-sm 만)
- 칸 위아래 32px 넘는 것을 24px 로. 이웃한 두 칸의 아래 · 위 여백이 더해져 24px 을 넘지 않게 한쪽만 둠
- 홈 year · destinations · 여행 타이밍 hero(py-12) · 달력 구역 · 질문 감싸는 칸(pb-10) · 예산 `.bud` 아래(3rem)

## 대안 · 트레이드오프
- 접힌 칸을 시트로 옮기기: 서버 HTML 과 어긋나고 움직임 코드가 끊김 → 한 번 더 그림
- 시트에서 고른 날을 본문과 따로 두기: 닫으면 고른 것이 사라져 헷갈림 → 상태를 함께 씀
- 창밖 그림을 휴대폰에서 빼기: 내용이 없어짐 → 시트에 그대로

## 파일 계획
- apps/web/src/features/home/** (blackfriday 제외)
- apps/web/src/features/flights/**
- apps/web/src/features/budget/**
- apps/web/src/app/globals.css (도착지 카드 규칙만)
- .changeset/0642-mobile-pages.md (@hav/web minor)
- 테스트(test): apps/web/src/checks/** · storybook/web/stories/** · apps/web/e2e/** · apps/web/e2e-responsive/**
- .agents/specs/0642-mobile-pages-1/**

## 계획 밖 변경 이유
-

## 위험
- 접힌 칸은 폭이 0 → airfare-motion 의 칸 폭 · 스크롤 계산(나누기 0) · 창밖 캔버스 크기 · 알약 높이 재기가 깨질 수 있음. 휴대폰에서 연 뒤 640 이상으로 넓혔을 때도 제대로 보여야 함
- 시트 안에서 처음 그려지는 캔버스 · 막대는 "화면에 들어오면" 신호로 시작함 → 시트 움직임 중에도 끝 상태까지 가는지 확인
- 도시 고르기 시트(city-sheet)는 본문에 남음 → 더 보기 시트와 동시에 열리지 않음
- 홈 첫 장 높이가 바뀜 → 인트로 끝 장면이 재는 자리 · 캐러셀 넘김이 그대로인지 확인
- 보호 파일(code-style-baseline.json 등)을 늘려야 하면 멈추고 lead 에게

## 검증 계획
- 작업 종류: 숫자 · 동작 (새 동작마다 기능 테스트)
- 단위: 더 보기 줄 목록을 만드는 순수 함수(자료 없음 · 일부만 · 모두) · 예산 줄 글의 N · 5곳 이하
- 스토리북 스토리 (web · 270 · 390 · 639 / 640 · 1280)
  - 화면마다: 보이는 칸 · 접힌 칸 · 줄 이름 · 시트마다 열기 · 닫기 · 초점 · 높이 · scrollY · 같은 id 없음 · 접근성
  - 여행 타이밍: 도시를 바꾼 뒤 출발일 시트를 열면 같은 도시 · 날짜를 고르면 탑승권이 그 날 · 요일 막대 · 최고 최저 내용 · 받기 실패 화면
  - 예산: 예산을 네 칩으로 바꿔도 페이지 높이 그대로 · 시트의 줄 수 = 도시 수
  - 문서 길이: 390 × 844 에서 2.8장 이하 · 칸 사이 여백 24px 이하
  - 서버 HTML(renderToStaticMarkup)에 접은 칸의 글
  - 390 에서 연 뒤 1280 으로 넓혀도 날짜 띠 · 그래프가 보임
- 깨질 것으로 보이는 기존 테스트: 휴대폰 폭에서 도착지 네 줄 · 12달 막대 · 창밖 12달 · 날짜 띠 · 요일별 · 최고 최저 · 예산 목록을 보던 스토리와 e2e (home · flights · airfare · budget). 지우지 말고 시트 안에서 보게 옮김. 640 이상 기대는 그대로
- e2e 는 새로 쓰지 않음 · 고친 spec 만 로컬에서
- 미리보기 390 · 270 · 1280 확인과 시안 비교 캡처 (test)
- 읽기 · 찾기 · CI 로그는 자리 서브에이전트

## 계획과 달라진 점
- 휴대폰의 도착지 알약은 보이는 2곳만 셈 (펼친 줄 수와 같게) · globals.css 는 바꾸지 않음
- `PeakSheet` 는 `graph/peak-body.tsx` 로 바꿈 · 270px 증상은 `flights/flights-page.css` 로 고침 (@hav/ui 그대로)
- 접기 표시가 `.af-facts` · `.bud-row` 의 display 에 지지 않게 각 CSS 에 한 줄씩 더함
- 달력 움직임은 본문 · 시트가 각각 만들고, 고른 날은 `sync` 로 따라감. 처음 움직임의 도착 칸은 "가장 싼 날" 대신 "지금 고른 날"

## 커밋 경고 판단
- `mx-auto max-w-page` · `bg-surface text-fg`: 그대로 둠. 폭 · 바탕은 이미 토큰
- `mt-1 text-note` · `inline-flex items-center gap-2` · `text-small whitespace-nowrap text-fg-2`: 그대로 둠. 배치 두세 개가 겹칠 뿐 하나의 부품이 아님
- airfare-calendar.tsx 의 className 조건 3 → 0: 기준 파일(code-style-baseline.json)은 보호 파일이라 그대로
