# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 몸 하나 `@hav/ui/three/ragdoll` (RagdollFigure · 표정 · gear)
- `worker-cat` (안전모 · 램프) · `money-cat` (₩ 금화)
- 웹 three-lazy · log · import-calc · /design 연결 · docs/design.md 갱신

## 파일 계획
- packages/ui/src/three/**
- apps/web/src/shared/three-lazy.tsx
- apps/web/src/features/log/**
- apps/web/src/features/import-calc/**
- apps/web/src/app/design/**
- docs/design.md

## 위험
- 기록 없음

## 검증 계획
- 헤드리스 크롬 촬영 스크립트로 표정 15개 확인
- `bash .agents/checks.sh`

## 계획과 달라진 점
- 얼굴 가면이 머리 구 안에 묻혀 앞으로 꺼내고 눈 · 코 · 입을 그 앞에 배치
- 앱 미리보기 창에서 3D 가 안 떠 헤드리스 크롬 촬영으로 확인 방식 변경
