# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- builder 가 부품마다 사용처 확인 결과를 plan.md 에 기록한 뒤 지움
- exports · sideEffects · kept-parts.json 에서 지운 경로 정리
- `home-flap-board.test.ts` 등 지운 파일을 읽는 검사는 test 가 고침

## 파일 계획
- packages/ui/src/three/**
- packages/ui/src/components/motion/**
- packages/ui/src/components/text/**
- packages/ui/package.json
- packages/config/kept-parts.json
- package.json
- package-lock.json
- docs/design.md
- docs/architecture.md
- apps/web/src/checks/**
- packages/ui/src/**/*.test.ts
- .agents/specs/0454-ui-unused/**
- .agents/orchestration/TASKS.md

## 위험
- 동적 불러오기 · 정적 자산 경로처럼 import 검색에 안 잡히는 사용처를 놓칠 가능성

## 검증 계획
- typecheck · lint · 단위 · 운영 · 어드민 빌드
- develop 대비 CSS · JS 결과물 비교
- 인트로 화면에서 3D 비행기 모델 로드 확인

## 계획과 달라진 점
- 처음엔 stage.tsx 를 남겼다가(plane.tsx 가 씀) 사용자 결정으로 plane.tsx · stage.tsx · lib/plane 까지 지움
- packages/ui 의 three · @react-three/* · @types/three 와 `./three/*` exports 뺌 · kept-parts dirs · files 모두 빈 목록
- plane.glb 는 남김: 인트로 비행기가 씀(lead 가 참조 0 으로 잘못 판단 · builder 가 바로잡음)
- 바뀐 파일 24개로 Quick 기준 초과 · 지우기뿐이라 Quick 유지
