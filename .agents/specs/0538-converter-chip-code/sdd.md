# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- converter.tsx 칩 안 `{amountText(...)} {code}` → `{amountText(...)}<span className="sr-only"> {code}</span>`
- 다른 동작 · 크기 · 색 그대로

## 파일 계획
- builder: apps/web/src/features/currencies/converter/converter.tsx · .changeset (@hav/web patch)
- test: 새 테스트 없음 · 기존 converter · switch 스토리 · currency-switch spec 이 그대로 맞는지 확인
- lead: .agents/specs/0538-converter-chip-code/**

## 계획 밖 변경 이유

## 위험
- 칩 글자를 정확히 비교하는 검사가 있으면 실패 → test 가 맞춤

## 검증 계획
- CI gate · test 가 기존 스토리 · 고른 spec 확인
