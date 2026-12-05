# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 페이지별 한 커밋으로 라벨 요소와 제목의 `mt-3` 등 간격 제거
- 화면 파일만 바뀌어 디자인 PR(`design` 라벨)
- 예산 카드 위 선 맞춤은 사용자 조건이라 기능 테스트로 유지

## 파일 계획
- apps/web/src/features/travel-price/components/flights-page.tsx
- apps/web/src/features/travel-price/components/prices-header.tsx
- apps/web/src/features/about/components/** 또는 apps/web/src/app/about/** (소개 머리)
- apps/web/e2e/** · **/*.test.ts(x) (test · 깨진 것만)
- docs/design-tests-pending.md (생기면)
- .agents/specs/0265-eyebrow-three/** · .agents/orchestration/TASKS.md

## 위험
- 제목이 올라오며 /prices 예산 카드 위 선이 어긋날 수 있음

## 검증 계획
- 깨진 기능 테스트 확인 · 예산 카드 위 선 맞춤 확인
- CI 에서 `bash .agents/checks.sh` PASS

## 계획과 달라진 점
- 기록 없음
