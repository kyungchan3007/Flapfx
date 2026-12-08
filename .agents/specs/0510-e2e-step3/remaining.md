[넓은 화면] › airfare-bars.spec.ts:39:3 › 서버 첫 그림 · 자바스크립트 없음 › 하이드레이션 뒤 구역 높이 · 가로 막대 자리가 바뀌지 않음 (JS 끈 첫 그림 = 켠 뒤)
[넓은 화면] › calc-roll.spec.ts:90:3 › 직구 계산 — 숫자 굴러가기 (작업 0227 · 모션 4번) › 한도 안 → 넘음으로 바뀔 때 · 넘음 → 안으로 — 합계 · 관세 · 부가세가 굴러 0 으로/값으로 (과세 가격 칸의 글 '한도 안이라 계산하지 않음' — 작업 0282 문구) @wide @critical
[넓은 화면] › country-pick.spec.ts:22:3 › 여행지 고르기 시트 (작업 0201) › 여행 물가 — 고른 나라 문장 · '다른 나라 보기' 로 바꿈 @wide @critical
[넓은 화면] › country-pick.spec.ts:32:3 › 여행지 고르기 시트 (작업 0201) › 여행 물가 — 자료 없는 대만(타이베이 · TWN)을 고르면 선택은 저장 · 반영되고, 대만 물가 숫자 없이 기본 문장 @wide @critical
[넓은 화면] › country-prices.spec.ts:24:3 › 나라 페이지 정적 HTML — 서버 첫 그림 (작업 0344) › /prices/JPN — 제목 문장 · 메타 · FAQPage 가 자바스크립트 없이 들어 있음 @wide
[넓은 화면] › country-prices.spec.ts:47:3 › 나라 페이지 화면 (작업 0344 · 시안 1-new · 2-new · 6-new) › 견줘 볼 나라를 누르면 그 나라 페이지 @wide @critical
[넓은 화면] › currency-answer-faq.spec.ts:18:3 › 통화 상세 정적 HTML — 서버 첫 그림 (작업 0345) › /currencies/JPY — 한 줄 답 · 질문 넷 · FAQPage 가 자바스크립트 없이 들어 있음 @wide
[넓은 화면] › currency-chips-mobile.spec.ts:29:3 › 휴대폰 칩 줄 — 가로 스크롤 없음 · 더보기 +N › 칩 줄 높이 — JS 끈 첫 그림 · 하이드레이션 뒤 · 폭 바뀐 뒤가 같음 (높이 바뀜 없음)
[넓은 화면] › currency-redesign.spec.ts:11:3 › 새 통화 상세 — 위쪽 · 머리 (작업 0219) › 검색 — combobox · 후보 listbox · 키보드로 골라 이동 @wide
[넓은 화면] › currency-search-sticky.spec.ts:28:3 › 접근성 · 움직임 › 붙은 동안 키보드로 입력 · 결과 이동이 됨 — Tab 으로 검색창에 닿고 입력 초점이 보임
[넓은 화면] › currency-search.spec.ts:30:3 › 통화 검색 — 콤보박스 › 화살표 아래 + 엔터 → /currencies/JPY · 활성 줄은 aria-activedescendant · aria-selected @wide
[넓은 화면] › currency-search.spec.ts:45:3 › 통화 검색 — 콤보박스 › 'zzzz' → '찾는 통화가 없습니다' + 고를 수 있는 통화 수(목록 링크 수와 같음) · 제안 줄은 없음 @wide @critical
[넓은 화면] › currency-search.spec.ts:56:3 › 통화 검색 — 콤보박스 › '달러' 입력 → 제안을 마우스로 누르면(휴대폰은 터치) 그 통화 상세로 감 @critical
[넓은 화면] › currency-switch.spec.ts:62:3 › 통화 바꾸기 전환 (작업 0231 · 모션 7 · 4) › 사이드바에서 고르면 사이드바가 닫히고 그 통화로 바뀜 — 끝 상태 = 그 통화 페이지를 새로 불러온 것과 같음 · 고른 표시가 옮겨 감 · 칩 맨 앞 (작업 0365: 맨 아래 표가 없어져 '위로 올라간 뒤 이동' 단계는 요구하지 않음) @critical @smoke
[넓은 화면] › error-screens.spec.ts:40:3 › 1번 없는 주소 — 404 (작업 0407) › 링크 다섯 — 메인 영역 안 · 순서 · 주소 · 글(› 포함) · 누르면 이동 @wide @critical
[넓은 화면] › error-screens.spec.ts:56:3 › 3번 화면 오류 — error 화면 (작업 0407) › 링크 다섯 — 1번과 같은 순서 · 주소 · 글 · 메뉴 띠와 바닥 띠가 있음 @wide @critical
[넓은 화면] › features.spec.ts:10:1 › 환율 계산기 — 외화를 넣으면 원화 결과가 바뀜 · 글자는 안 들어감 (작업 0086 · 0170 · 0463) @wide @critical
[넓은 화면] › flights-chips.spec.ts:55:3 › 더보기 판 › 판에서 고름 → 닫힘 · 탑승권 도시 바뀜 · 줄에 눌린 칩으로 보임(칸 수 그대로) · 초점이 사라지지 않음 @critical
[넓은 화면] › flights-window.spec.ts:40:3 › 여행 타이밍 — 창밖으로 보는 12달 (작업 0229 · 모션 1번) › 달 고르기 — 글자판 · 계절 · 꼬리표 · 큰 숫자(카운트업 뒤 같은 값) · 비교 글 · 눌림 표시 · 창 설명이 함께 바뀜 @wide @critical @smoke
[넓은 화면] › home-pick.spec.ts:41:3 › 검색으로 고르기 — 네 도시 밖 (작업 0393 R1 · R3) › 제안 줄 클릭 · 보기 단추 · Enter 가 같은 결과 — 방콕을 입력해 세 가지로 고름 @wide @critical
[넓은 화면] › home.spec.ts:12:1 › 메뉴 '오늘 환율' → 홈의 도착지별 환전 타이밍 구역(#today)으로 (작업 0233 · 자세한 위치는 today-anchor.spec) @critical
[넓은 화면] › input-filter.spec.ts:17:3 › 숫자 칸 — 숫자만 · 자동 쉼표 (작업 0463) › /calc — 0 은 '0보다 커야' · 관세율 150 은 안 들어감 · 옛 오류 문구 없음 @wide @critical
[넓은 화면] › motion-light.spec.ts:18:3 › 움직임 가볍게 (작업 0281) › JavaScript 를 끄고도 — 홈 도착지 카드 · 통화 상세 숫자가 최종 값으로 보임
[넓은 화면] › page-load.spec.ts:4:1 › / — 도착지 줄이 나오고 숫자가 있음 @wide @critical
[넓은 화면] › page-load.spec.ts:9:1 › /currencies — 통화 목록 줄이 나오고 환율 숫자가 있음 @wide @critical
[넓은 화면] › page-load.spec.ts:16:1 › /currencies/USD — 큰 환율 숫자가 나옴 @wide @critical
[넓은 화면] › page-load.spec.ts:21:1 › /prices/JPN — 나라 물가 문장이 나옴 @wide @critical
[넓은 화면] › page-load.spec.ts:26:1 › /calc — 계산 결과에 원화 금액이 나옴 @wide @critical
[넓은 화면] › page-load.spec.ts:31:1 › /about — 열리고(200) 큰 제목이 보임 @wide @critical
[넓은 화면] › page-load.spec.ts:36:1 › /design — 열리고(200) 첫 구역 제목이 보임 @wide @critical
[넓은 화면] › pages.spec.ts:26:3 › 여행 물가 — 통화로 거르기 (작업 0193) › 상세 → 링크 → 그 통화 나라만 · 안내 · 전체 보기 @wide @critical
[넓은 화면] › pages.spec.ts:47:1 › 메뉴 — 새 화면으로 이동 (휴대폰은 메뉴 버튼을 먼저 펼침) @critical
[넓은 화면] › rate-ticker.spec.ts:26:3 › 움직임 › 자바스크립트 꺼짐 — 서버 첫 그림에 띠 · 흐르지 않고 가로 스크롤
[넓은 화면] › resp-audit.spec.ts:72:3 › home-sea — 270 · 390 페이지 넘침 없음 (넓은 글꼴) @wide
[넓은 화면] › resp-audit.spec.ts:72:3 › currencies — 270 · 390 페이지 넘침 없음 (넓은 글꼴) @wide
[넓은 화면] › resp-audit.spec.ts:72:3 › currency-JPY — 270 · 390 페이지 넘침 없음 (넓은 글꼴) @wide
[넓은 화면] › resp-audit.spec.ts:72:3 › prices — 270 · 390 페이지 넘침 없음 (넓은 글꼴) @wide
[넓은 화면] › resp-audit.spec.ts:72:3 › prices-VNM — 270 · 390 페이지 넘침 없음 (넓은 글꼴) @wide
[넓은 화면] › resp-audit.spec.ts:72:3 › flights — 270 · 390 페이지 넘침 없음 (넓은 글꼴) @wide
[넓은 화면] › resp-audit.spec.ts:72:3 › calc — 270 · 390 페이지 넘침 없음 (넓은 글꼴) @wide
[넓은 화면] › resp-audit.spec.ts:72:3 › about — 270 · 390 페이지 넘침 없음 (넓은 글꼴) @wide
[넓은 화면] › resp-audit.spec.ts:72:3 › 404 — 270 · 390 페이지 넘침 없음 (넓은 글꼴) @wide
[넓은 화면] › resp-audit.spec.ts:72:3 › prices-currency-EUR — 270 · 390 페이지 넘침 없음 (넓은 글꼴) @wide
[넓은 화면] › resp-audit.spec.ts:72:3 › design — 270 · 390 페이지 넘침 없음 (넓은 글꼴) @wide
[휴대폰] › airfare-bars.spec.ts:39:3 › 서버 첫 그림 · 자바스크립트 없음 › 하이드레이션 뒤 구역 높이 · 가로 막대 자리가 바뀌지 않음 (JS 끈 첫 그림 = 켠 뒤)
[휴대폰] › currency-chips-mobile.spec.ts:29:3 › 휴대폰 칩 줄 — 가로 스크롤 없음 · 더보기 +N › 칩 줄 높이 — JS 끈 첫 그림 · 하이드레이션 뒤 · 폭 바뀐 뒤가 같음 (높이 바뀜 없음)
[휴대폰] › currency-search-sticky.spec.ts:28:3 › 접근성 · 움직임 › 붙은 동안 키보드로 입력 · 결과 이동이 됨 — Tab 으로 검색창에 닿고 입력 초점이 보임
[휴대폰] › currency-search.spec.ts:56:3 › 통화 검색 — 콤보박스 › '달러' 입력 → 제안을 마우스로 누르면(휴대폰은 터치) 그 통화 상세로 감 @critical
[휴대폰] › currency-switch.spec.ts:62:3 › 통화 바꾸기 전환 (작업 0231 · 모션 7 · 4) › 사이드바에서 고르면 사이드바가 닫히고 그 통화로 바뀜 — 끝 상태 = 그 통화 페이지를 새로 불러온 것과 같음 · 고른 표시가 옮겨 감 · 칩 맨 앞 (작업 0365: 맨 아래 표가 없어져 '위로 올라간 뒤 이동' 단계는 요구하지 않음) @critical @smoke
[휴대폰] › flights-chips.spec.ts:55:3 › 더보기 판 › 판에서 고름 → 닫힘 · 탑승권 도시 바뀜 · 줄에 눌린 칩으로 보임(칸 수 그대로) · 초점이 사라지지 않음 @critical
[휴대폰] › home.spec.ts:12:1 › 메뉴 '오늘 환율' → 홈의 도착지별 환전 타이밍 구역(#today)으로 (작업 0233 · 자세한 위치는 today-anchor.spec) @critical
[휴대폰] › motion-light.spec.ts:18:3 › 움직임 가볍게 (작업 0281) › JavaScript 를 끄고도 — 홈 도착지 카드 · 통화 상세 숫자가 최종 값으로 보임
[휴대폰] › pages.spec.ts:47:1 › 메뉴 — 새 화면으로 이동 (휴대폰은 메뉴 버튼을 먼저 펼침) @critical
[휴대폰] › rate-ticker.spec.ts:26:3 › 움직임 › 자바스크립트 꺼짐 — 서버 첫 그림에 띠 · 흐르지 않고 가로 스크롤
Total: 54 tests in 22 files
