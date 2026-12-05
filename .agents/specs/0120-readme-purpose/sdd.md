# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- README 초안을 사용자와 맞춘 뒤 반영 · 스크린샷은 docs/images 에 저장
- 홈 환율 줄은 줄바꿈 안 되게 조정

## 파일 계획
- README.md · docs/images/**
- apps/web/src/features/about/about-page.tsx
- apps/web/src/features/home/home.tsx
- docs/geo-measurement.md
- .agents/specs/0120-readme-purpose/**

## 위험
- 환율 소수 자릿수에 따라 줄바꿈이 달라지는데 반응형 점검은 가로 넘침만 확인

## 검증 계획
- bash .agents/checks.sh · 운영 화면 확인

## 계획과 달라진 점
- 기록 없음
