# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 두 곳 이상에서 쓰므로 shared/ticker 에 부품 하나 · 바탕만 data-variant(hero · fixed)로 구분
- 계산(순서 · 금액 글 · 항목 목록)은 ticker.ts, 상태(멈춤 · 움직임 줄이기)는 커스텀 훅, tsx 는 그리기만
- 금액 글은 홈 도착지 목록과 같은 함수를 공통으로 옮겨 씀
- 순서: 주요 10개 통화 먼저, 나머지 코드 순 · 줄을 두 번 이어 붙여 무한 흐름 · 복사본은 aria-hidden
- 홈 밖 페이지는 layout 이 latest · signals 를 받아 바닥 띠를 그림, 띠 높이만큼 아래 여백을 처음부터 확보
- 자료 예외: 환율 없는 통화 제외 · 신호 없으면 금액만 · 하나도 없으면 띠 없음

## 파일 계획
- builder: apps/web/src/features/ticker/** 또는 apps/web/src/shared/ticker/**(두 곳 이상에서 쓰므로 shared · rate-ticker.tsx 그리기 · use-rate-ticker.ts 상태 · ticker.ts 순서 · 금액 · 항목 · ticker.css) · 금액 글 공통화(home/common 의 함수를 shared 로) · apps/web/src/features/home/carousel/hero-carousel.tsx · home.tsx · 홈 밖 페이지에 바닥 띠를 붙일 곳(app/layout 또는 각 page · 공통 바닥 여백) · packages/ui/src/tokens.css(필요한 토큰만)
- test: ticker 단위(순서 · 금액 · 예외) · apps/web/e2e/rate-ticker.spec.ts(새로 · e2e-map) · resp-audit 가 띠 때문에 깨지지 않는지 · 시안과 같은 구도 캡처(1440 · 390)
- .agents/specs/0399-rate-ticker/** · .agents/orchestration/TASKS.md

## 위험
- 유리 바탕 위 흰 글자 대비 부족
- 바닥 고정 띠가 메뉴 · 시트 · 바닥 출처 띠를 덮을 가능성(z-index · 여백)
- 띠가 붙을 때 · 글꼴 로딩 때 페이지 위치가 움직일 가능성

## 검증 계획
- 단위: 순서 · 금액 글 · 자료 예외
- e2e(rate-ticker.spec.ts): 홈 띠 위치 · 홈 밖 바닥 고정(맨 위 · 중간 · 맨 아래) · 메뉴 · 시트가 위 · 320~1600px 겹침 없음
- 흰 본문 · 파란 머리 위 글자 대비 측정값 기록 · 시안과 같은 구도 캡처

## 계획과 달라진 점
- apps/web/src/app/layout.tsx 에서 바닥 띠를 그림(홈 '/' 제외 · 서버 첫 그림부터)
- 통화 목록 이름에 GBP "영국 파운드" 추가: 통화 상세 · 통화 목록 부제에도 같이 반영
- 바닥 띠 글자 대비 2.1~3.6 으로 4.5 미달: 허용 최대 .42 적용, 이후 결정은 사용자에게 남김(토큰 --hav-ticker-glass-bg)
- 반응형 점검 전체는 다음 main 전체 e2e 로 미룸
