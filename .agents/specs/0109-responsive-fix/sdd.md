# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- 공통 메뉴 컴포넌트에 좁은 화면 줄바꿈 추가
- 고정 칸(홈 여행지 지구본 · 작업실 패널) top 값을 메뉴 높이에 맞춤
- 그래프 최고 · 최저 글자를 SVG 밖 HTML 로 옮김

## 파일 계획
- packages/ui/src/components/nav-bar.tsx
- apps/web/src/shared/year-chart.tsx
- apps/web/src/features/log/log-body.tsx
- apps/web/src/features/home/trip-scenes.tsx
- .agents/specs/0109-responsive-fix/**

## 위험
- 파이어폭스 · 엣지 직접 점검 공백
- 점검이 1280 위주라 320 이 e2e 에 없음

## 검증 계획
- Playwright 크롬 · WebKit 으로 6페이지 × 4너비 다시 점검
- bash .agents/checks.sh

## 계획과 달라진 점
- 파이어폭스 점검은 실행 실패로 빠짐 (CI 점검은 작업 0110)
