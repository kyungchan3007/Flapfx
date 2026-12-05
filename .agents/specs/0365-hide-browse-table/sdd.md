# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 통화 상세 경로에서만 둘러보기 표 구간을 뺌.
- 공통 사이드바가 닫힌 상태로 목록을 미리 그리게(필요하면 side-panel 부품 · 훅 수정).
- 작업 종류 ③(링크 · 동작): 요구마다 기능 테스트 · 이 표를 보던 기존 테스트는 표 없음 · 사이드바 목록 링크 있음으로 고침.

## 파일 계획
- apps/web/src/app/currencies/** · apps/web/src/features/currencies/**
- packages/ui/src/components/layout/side-panel.tsx · packages/ui/src/hooks/side-panel/** (닫힌 상태로 미리 그리기가 필요하면)
- .changeset/*.md (patch)
- *.test.ts · apps/web/e2e/** · .agents/e2e-map.json (test)
- .agents/specs/0365-hide-browse-table/** · .agents/orchestration/TASKS.md

## 위험
- 닫힌 목록이 화면 읽기 프로그램에 두 번 읽힐 수 있음.
- 표를 보던 기존 spec(통화 바꾸기 전환 등)이 깨짐.

## 검증 계획
- 정적 HTML 링크 개수 · 화면에 표 없음 · 닫힌 목록 접근성 트리 제외 확인.
- bash .agents/checks.sh PASS.

## 계획과 달라진 점
- 통화 바꾸기 전환 세 검사를 사이드바 끝 상태 기준으로 고침 · 지금 통화 표시는 사이드바 목록에서 확인.
