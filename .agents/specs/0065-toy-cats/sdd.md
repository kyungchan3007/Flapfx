# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `ragdoll.tsx` → `cat-figure.tsx` 로 이름 변경 · 두 모습 지원
- gear "hardhat" → "suit" · 안전모 · 램프 제거
- /design 페이지 · mood.ts · docs/design.md 갱신

## 파일 계획
- packages/ui/src/three/**
- apps/web/src/features/log/mood.ts
- apps/web/src/app/design/**
- docs/design.md
- .agents/specs/0065-toy-cats/**

## 위험
- 기록 없음

## 검증 계획
- 작업 고양이는 /design · 계산기 고양이는 실제 밝은 배경에서 표정마다 촬영
- `bash .agents/checks.sh`

## 계획과 달라진 점
- 반쯤 감은 눈이 비웃는 표정으로 보여 뜬 눈 · 감은 눈 · 웃는 눈 셋만 사용
- 촬영 스크립트 대기 조건을 networkidle0 에서 load 로 변경
