# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 0273 과 같은 규칙(가장 가까운 단계 · 같은 거리면 큰 쪽 · 줄 높이 비율 유지)
- 디자인 PR(design 라벨)

## 파일 계획
- apps/web/src/features/travel-price/** (prices 쪽)
- apps/web/src/features/intro/**
- packages/ui/src/** (여행 물가 부품이 있으면)
- apps/web/e2e/** · apps/web/src/**/*.test.ts(x) · docs/design-tests-pending.md (test)
- .agents/specs/0274-type-scale-2/** · .agents/orchestration/TASKS.md

## 위험
- 로컬 e2e 가 다른 worktree 의 고아 서버(포트 4399)를 재사용해 옛 빌드로 통과할 가능성

## 검증 계획
- 예산 카드 결과 숫자 44 → 48px 로 단위 · e2e(prices-redesign) 맞춤
- 로컬 e2e 전 4399 점검 · CI 에서 `bash .agents/checks.sh` PASS

## 계획과 달라진 점
- apps/web/src/app/globals.css 수정: 여행 물가 카드 도시 이름 크기(34 → 36 · 휴대폰 26 → 28)가 이 파일에 있음
- 허점: 고아 정적 서버 재사용으로 로컬 통과가 무효였고 gate 1회 실패 · 대책은 e2e 전 4399 점검 · 서버까지 정리 · worktree 별 서버 분리는 후보
