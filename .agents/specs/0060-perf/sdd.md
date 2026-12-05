# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 측정: Lighthouse 12.8.2 모바일 · 3번 중앙값 · LCP 단계 · 밀림 요소 확인
- 떠오름(Reveal)을 CSS 만으로 · 만드는 중 첫 장면 숨김 제거 (LCP 원인: JS 전 opacity 0)
- `@hav/ui/lazy-near`: 화면 가까이 + 브라우저 한가할 때만 3D 로드 · 로드 전 같은 크기 빈 칸
- 기록 패널 높이 미리 확보

## 파일 계획
- packages/ui/src/components/lazy-near.tsx
- packages/ui/src/components/reveal.tsx
- packages/ui/src/tokens.css
- apps/web/src/shared/three-lazy.tsx
- apps/web/src/features/log/**
- docs/design.md

## 위험
- 지연 로드로 3D 가 늦게 보임

## 검증 계획
- 미리보기 배포 Lighthouse 4페이지 3번 중앙값
- `bash .agents/checks.sh` · 운영 다시 측정

## 계획과 달라진 점
- 글꼴이 LCP 주원인이라는 앞선 추정이 틀려 글꼴 작업 제외
