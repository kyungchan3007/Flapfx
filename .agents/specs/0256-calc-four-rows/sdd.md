# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- calc-form.tsx 하나만 수정 · 화면 파일이라 디자인 PR(`design` 라벨) · hooks · lib 변경 없음
- 앞선 판의 커밋 안 된 수정(subgrid · content-evenly)은 새 기준과 다르면 버리고 새로 구현

## 파일 계획
- apps/web/src/features/import-calc/components/calc-form.tsx
- apps/web/e2e/** · apps/web/src/**/*.test.ts(x) (test · 깨진 것만)
- docs/design-tests-pending.md (생기면)
- .agents/specs/0256-calc-four-rows/** · .agents/orchestration/TASKS.md

## 위험
- 결과 카드 높이가 바뀌면 위아래 여백 값이 달라짐(64px 는 고정)

## 검증 계획
- 0251 간격 테스트를 새 조건(칸 사이 64px · 위아래 여백 같음 · 아래 선 맞음)으로 교체
- CI 에서 `bash .agents/checks.sh` PASS

## 계획과 달라진 점
- 작업서가 한 번 바뀜: 라벨 포함 덩어리 기준(11:19Z 판) 폐기 · 입력 칸 상자 기준 64px(시안 29 B안)로 교체
- 이후 0259(세 구역)로 이 모양 자체가 다시 바뀜
