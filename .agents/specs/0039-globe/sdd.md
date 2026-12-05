# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- three.js · @react-three/fiber · drei: 어두운 구 · 위경도선 · 테두리 빛 · 도시 점 · 호
- 위경도 → 3D 좌표 · 대권 호 · 처음 방향을 순수 함수로 (테스트)
- dynamic import · ssr 없음으로 3D 지연 로드
- 신호 없으면 호 회색

## 파일 계획
- apps/web/src/app/**
- packages/ui/src/components/nav-bar.tsx
- apps/web/src/features/globe/**
- apps/web/src/features/home/**
- apps/web/package.json
- package-lock.json

## 위험
- 움직임 줄이기 · WebGL 없음은 도구로 재현하지 못해 코드로만 확인

## 검증 계획
- 순수 함수 테스트 9개 (서울 ↔ 도쿄 거리 대조)
- build · 첫 로드 스크립트 목록 확인
- 브라우저 확인 (데스크톱 · 휴대폰 · 시간차 캡처로 회전)
- `bash .agents/checks.sh`

## 계획과 달라진 점
- 카메라 거리 · 호 높이를 화면 보고 조정 (틀 밖으로 나감)
- 렌더 안 Math.random 이 린트에 걸려 호 순서로 고정
- 계속 회전 대신 한국 주변 왕복으로 변경 (사용자 결정)
