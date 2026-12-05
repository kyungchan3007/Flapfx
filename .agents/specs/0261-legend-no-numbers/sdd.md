# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 범례 이름에서 값 표시 제거 · 공용 부품이면 선택 값 추가
- 화면 파일만이라 디자인 PR(`design` 라벨)
- 범례에 숫자를 기대하던 테스트는 사용자가 바꾼 조건으로 갱신
- 0260 과 파일이 겹치지 않아 나란히 진행

## 파일 계획
- apps/web/src/features/travel-price/components/** (범례 · 그래프 부품)
- packages/ui/src/components/** (범례 부품이 공용이면)
- **/*.test.ts(x) · apps/web/e2e/** (test · 깨진 것만)
- docs/design-tests-pending.md (생기면)
- .agents/specs/0261-legend-no-numbers/** · .agents/orchestration/TASKS.md

## 위험
- 공용 부품 변경이 직구 수입물가 그래프 범례까지 번짐

## 검증 계획
- 깨진 테스트만 확인(0260 테스트 다음 순서)
- CI 에서 `bash .agents/checks.sh` PASS

## 계획과 달라진 점
- 기록 없음
