# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 두 페이지가 같이 쓰는 FaqList(packages/ui)의 가운데 정렬(mx-auto) 제거.
- 테두리 링크 공통 부품을 packages/ui 에 추가 · 나라 수는 나라 목록 길이로 계산.
- 작업 종류: 정렬은 ②(새 테스트 없음) · 버튼 글 · 나라 수 · 링크는 ③(기능 테스트).

## 파일 계획
- packages/ui/src/components/** (FaqList · 테두리 버튼 공통 부품)
- apps/web/src/features/prices/country/** · apps/web/src/features/currencies/detail/**
- .changeset/*.md
- *.test.ts · apps/web/e2e/** · .agents/e2e-map.json (test)
- .agents/specs/0355-faq-left-cta/** · .agents/orchestration/TASKS.md

## 위험
- 공통 부품 정렬 변경이 FaqList 를 쓰는 다른 화면에도 퍼짐.

## 검증 계획
- 단위 · e2e: 버튼 글 · 나라 수 · 링크 대상 · 누르는 자리 44px.
- 두 페이지 기존 e2e 로컬 확인 · CI gate.

## 계획과 달라진 점
- 기록 없음
