# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `@hav/ui/three/ragdoll` 몸을 자세 단위로 재구성 (앉기 · 식빵 · 서기 · 기지개 · 말고 자기 · 등 세우기 · 삐쳐 앉기) · 자세 사이 부드러운 전환
- 걷기 네 발 · 책상 사이는 옆모습 (stations)
- 소품은 키보드 · 작은 화면만
- mood.ts 의 상태 → 동작 연결 갱신

## 파일 계획
- packages/ui/src/three/**
- apps/web/src/features/log/mood.ts
- docs/design.md

## 위험
- 기록 없음

## 검증 계획
- 헤드리스 크롬으로 표정마다 촬영 (긴 동작은 시간차로 여러 장)
- `bash .agents/checks.sh`

## 계획과 달라진 점
- 꼬리 회전 방향을 사진 확인 뒤 반대로 수정
