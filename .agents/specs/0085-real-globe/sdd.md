# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 원본(퍼블릭 도메인) 5400×2700 → 2048×1024 JPEG 로 줄여 `public/textures` 에 둠
- `Globe` 가 `texture` 주소를 받음 (디자인 시스템은 파일 위치를 모름)
- 사진 전 · 실패 시 예전 어두운 구 + 위경도선 · 사진이 있으면 위경도선 제거
- `fitDistance`(geo.ts): 칸 비율로 카메라 거리 계산 · 좁은 칸만 물림

## 파일 계획
- packages/ui/src/three/globe.tsx
- packages/ui/src/three/geo.ts
- packages/ui/src/three/geo.test.ts
- apps/web/public/textures/earth-2048.jpg
- apps/web/src/features/home/places.ts
- apps/web/src/features/home/home.tsx
- apps/web/src/features/home/trip-scenes.tsx
- docs/design.md
- .agents/specs/0085-real-globe/**

## 위험
- 사진 용량 · 로드 지연 (약 350KB)

## 검증 계획
- geo 단위 테스트
- 로컬 빌드 네 폭 화면
- `bash .agents/checks.sh`

## 계획과 달라진 점
- 사진을 나중에 넣으면 셰이더가 다시 안 만들어져 회색 구가 됨 → key 로 재질 재생성
