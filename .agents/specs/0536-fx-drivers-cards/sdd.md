# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 자료: apps/web/src/features/currencies/page-data/load.ts
  - code === "USD" 일 때만 `api.indicator(series, 27)` 6개 (물가 전년 대비에 12개월 더) · 실패하면 구역에 "지표를 받지 못했습니다" 한 줄 (높이 같음)
- 계산(순수 · 새 폴더 apps/web/src/features/currencies/fx-drivers/)
  - `fx-drivers-view.ts`: 15개월 축(이번 달 끝) · 카드 4장 값 · 발표 전 칸 · 금리 차이 · 전년 대비 · 억 달러 · 큰 숫자 · 한 줄 · 범례 · aria 이름 · 표 행
  - `month-rate.ts`: history → 달별 마지막 고시일 원/달러
  - `fx-drivers-layout.ts`: SVG 좌표(선 · 칠 · 막대 · 0 기준선 · 눈금 2~3개)
- 상태: `use-fx-drivers.ts` (고른 달 · 마우스 · 터치 · 화살표 · Esc) · 네 카드가 같은 달 공유
- 화면(로직 없음): `fx-drivers.tsx`(구역 · 제목 · 꼬리 줄) · `fx-driver-card.tsx` · `fx-line-chart.tsx` · `fx-bar-chart.tsx` · `fx-drivers-table.tsx`(글로 읽히는 표 · 시각적으로 숨김)
- 자리: currency-detail.tsx 1년 흐름 블록과 물가 링크 사이
- 색: packages/ui/src/tokens.css 에 `--hav-country-kr` · `--hav-country-us` (#3a5bd9 · #d97a16 · 바탕 대비 확인) · 음수 막대는 기존 `--hav-expensive` · 양수 `--hav-cheap` 계열 → @hav/ui 변경 기록 (등급 사용자 확인)
- 높이: 그래프 칸 고정 · 말풍선은 absolute · 끝 값은 숨김(visibility) · 카드 문구 줄 수 고정

## 파일 계획
- builder
  - apps/web/src/features/currencies/page-data/load.ts
  - apps/web/src/features/currencies/detail/currency-detail.tsx
  - apps/web/src/features/currencies/fx-drivers/ (새: fx-drivers-view.ts · month-rate.ts · fx-drivers-layout.ts · use-fx-drivers.ts · fx-drivers.tsx · fx-driver-card.tsx · fx-line-chart.tsx · fx-bar-chart.tsx · fx-drivers-table.tsx · fx-drivers.css)
  - packages/ui/src/tokens.css
  - .changeset (web minor · ui 등급 확인 뒤)
- test (작업 종류: 숫자 · 동작 · 사용자 조건(높이 그대로 · 270 한 줄) → 요구마다)
  - fx-drivers/*.test.ts (계산 · 좌표 · 달별 원/달러)
  - storybook/web/stories/currencies/fx-drivers.stories.tsx (폭별 · 말풍선 · 키보드 · 높이 · 접근성)
  - 기존 currencies spec 이 깨지면 고침 · 새 e2e 없음(#675 기준)
- lead: .agents/specs/0536-fx-drivers-cards/**

## 계획 밖 변경 이유

## 위험
- 빌드 때 6개 요청이 늘어남 (USD 한 페이지) · D1 읽기는 지표당 27행 · 응답 캐시
- ECOS 첫 수집 전(운영 반영 전)에는 운영 · 미리보기에 자료가 없음 → "운영에 자료가 생기기 전까지 미리보기 · 운영에 빈 상태로 보입니다" (develop 미리보기는 develop D1 기준)
- 색 토큰 예외 범위: 값 색은 tokens.css 에만 (컴포넌트에 #값 금지)
- 버전: @hav/web minor(새 구역) · @hav/ui 토큰 추가 등급은 사용자 확인

## 검증 계획
- test: 단위 · 스토리 · typecheck · lint · 고른 spec 은 CI
- 미리보기 /currencies/USD 1440 · 390 (자료 있을 때)
