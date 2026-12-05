# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 한 줄 답 문장 함수 수정 · 상자에 최소 높이(넓은 화면 한 줄 · 휴대폰 두 줄).
- 고른 통화 상태를 칩 · 검색 · 사이드바가 같이 씀 · 페이지 흐름 안에서만 기억.
- side-panel-motion.ts: 움직임 전에 목록을 맞추고 목표 위치를 잼 · 보이지 않는 줄 국기는 버튼 자리에서 작아짐 · 시트는 날아가기 없음.
- 작업 종류 ③: 요구마다 기능 테스트 먼저 · 움직임 모양은 @design.

## 파일 계획
- apps/web/src/features/currencies/** (한 줄 답 · 고른 통화 · 칩 · 검색)
- packages/ui/src/lib/side-panel/** · packages/ui/src/components/layout/side-panel.tsx · packages/ui/src/hooks/side-panel/**
- .changeset/*.md (patch)
- *.test.ts · apps/web/e2e/** · .agents/e2e-map.json (test)
- .agents/specs/0366-currency-fixes/** · .agents/orchestration/TASKS.md

## 위험
- 공통 사이드바 모션이라 여행 물가 사이드바도 같이 바뀜.
- 화면 문장이 바뀌어 그 문장을 보는 기존 spec 이 깨질 수 있음.

## 검증 계획
- 단위 · e2e: 한 줄 답 문장 · 높이 고정 · 버튼 국기 규칙 · 날아갈 국기 수.
- bash .agents/checks.sh PASS.

## 계획과 달라진 점
- 4번 원인 확인: 펼침 시작 뒤 목표 위치를 재 32px 어긋남 · 목록 위로 벗어난 기본 국기 넷도 날아감(보이는 범위 확인은 닫기에만 있었음).
- 바뀐 한 줄 답 문장을 보는 기존 spec(currency-answer-faq 등)을 같은 PR 에서 고치지 않아 main 전체 e2e 에서 실패 · 작업 0379 에서 고침.
