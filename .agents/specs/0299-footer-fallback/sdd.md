# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- packages/shared 에 환율 출처 상수를 두고 다섯 페이지 바닥 띠가 그 상수를 사용
- 옛 문구를 고정한 테스트(0286 footer-same 등)는 새 문구로

## 파일 계획
- packages/shared/src/domain/** (출처 상수)
- apps/web/src/features/{home,currencies,import-calc,travel-price}/**
- apps/web/e2e/** · **/*.test.ts(x) · .agents/e2e-map.json (test)
- .agents/specs/0299-footer-fallback/** · .agents/orchestration/TASKS.md

## 위험
- 긴 문구로 좁은 폭에서 바닥 띠 넘침 가능성

## 검증 계획
- 다섯 페이지 새 문구 · 넘침 없음 기능 테스트(1280 · 390 · 360)
- shared 단위(출처 상수) · 소개 · 없는 주소 페이지는 그대로인지 확인
- CI gate PASS

## 계획과 달라진 점
- 기록 없음
