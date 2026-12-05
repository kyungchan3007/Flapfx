# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- price-route · lib/price-route · ruler-chart · shared travel.ts · airfare.ts · 항공료 화면 문구 교체
- shared 문구가 바뀌어 평소 PR

## 파일 계획
- apps/web/src/features/travel-price/**
- packages/ui/src/components/data/ruler-chart.tsx
- packages/shared/src/domain/** (travel.ts · airfare.ts)
- docs/domain/** (항공료 쪽 같은 낱말이 있으면)
- apps/web/e2e/** · **/*.test.ts(x) · .agents/e2e-map.json (test)
- .agents/specs/0277-word-cheap-2/** · .agents/orchestration/TASKS.md

## 위험
- 길어진 문구의 넘침 · 밀림
- 새 spec 의 연결표 누락(0276 에서 gate 실패한 원인)

## 검증 계획
- 옛 문구 고정 단위 · e2e(airfare-calendar · flights-redesign · flights-design · prices-route)를 새 문구로
- word-cheap 에 여행 물가 · 여행 타이밍 검사 추가(옛 낱말 없음 · 바꾸지 않는 곳 그대로)
- 하네스 테스트 로컬 확인을 test 체크 목록에 추가

## 계획과 달라진 점
- 기록 없음
