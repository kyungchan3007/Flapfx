# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 디자인 시스템 `@hav/ui/field` (Input · Select): 안쪽 border 1px · radius-field(14px, 새 토큰) · 높이 48px · 같은 화살표
- 찾기 칸 · 계산기가 같은 컴포넌트 사용
- 통화 목록 칸: ring 대신 border · 스크롤 영역 안쪽 여백 · 넓은 화면 지역 버튼 줄바꿈

## 파일 계획
- packages/ui/src/components/field.tsx
- packages/ui/src/tokens.css
- apps/web/src/features/currencies/currency-list.tsx
- apps/web/src/features/import-calc/calc-form.tsx
- docs/design.md

## 위험
- 기록 없음

## 검증 계획
- 운영 · 로컬을 2배로 찍어 비교 (넓은 화면 · 휴대폰)
- `bash .agents/checks.sh`

## 계획과 달라진 점
- 1px 잘림이 1배 캡처로 안 보여 2배 촬영 스크립트로 확인 방식 변경
