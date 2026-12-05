# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- 홈 바다 띠 컴포넌트에서 두 줄 제거 · 도메인 문서 FX-08 수정
- 커밋은 테스트 → 화면 → 문서 단계별
- 담당: test 먼저(두 문구 없음 · 판정 줄 유지 · 통화 상세 유지 · FX-08 문구) · builder 구현

## 파일 계획
- .agents/specs/0174-home-band-trim/**
- .agents/orchestration/TASKS.md
- apps/web/src/features/home/**
- apps/web/src/shared/*.test.ts
- apps/web/e2e/home.spec.ts
- docs/domain/fx.md

## 위험
- 홈에서 기준일 안내가 빠져 주말 값을 오늘 값으로 오해할 가능성 (출처는 바닥 띠에 유지)

## 검증 계획
- 단위 테스트 · home e2e
- bash .agents/checks.sh

## 계획과 달라진 점
- 기록 없음
