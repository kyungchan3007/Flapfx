# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- side-panel-motion.ts 의 playOpen · playClose 에서 outline 을 빼고 바탕 · 그림자 키프레임으로 바꿈.
- 경계 그림자는 tokens.css 토큰 · 열린 사이드바와 시트에 같은 토큰 적용.
- 시작 요소가 없을 때 · 움직임 줄이기에서도 그림자는 남음.
- 운영 화면 변경이라 .changeset patch.

## 파일 계획
- packages/ui/src/lib/side-panel/side-panel-motion.ts
- packages/ui/src/components/layout/side-panel.tsx
- packages/ui/src/tokens.css
- .changeset/*.md (patch)
- *.test.ts · apps/web/e2e/** · .agents/e2e-map.json (test)
- .agents/specs/0370-side-morph/** · .agents/orchestration/TASKS.md

## 위험
- 공통 부품이라 세 화면 모두 바뀜.
- 그림자 값이 기존 공통 컴포넌트 그림자 금지 규칙과 부딪힘.
- outline 을 확인하던 테스트가 깨질 수 있음.

## 검증 계획
- builder 구현 → test 가 테스트 손보기 · 1440 · 900 · 375 확인.
- bash .agents/checks.sh PASS.

## 계획과 달라진 점
- 첫 gate 실패: 모션 파일의 색 · 그림자 숫자를 토큰으로 옮김.
- 공통 컴포넌트 그림자 금지 규칙에 side-panel.tsx 를 예외로 추가(경계 구분 · 작업 0250 팝업 그림자와 같은 근거).
