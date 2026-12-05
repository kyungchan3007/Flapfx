# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- apps/api/package.json wrangler 범위를 `^4.171.0` 로 · `npm install` 로 lock 갱신
- wrangler 를 루트에 두어 사이트 · 어드민 배포의 `npx wrangler` 가 찾게 함

## 파일 계획
- apps/api/package.json
- package-lock.json
- .agents/specs/0468-wrangler-sec/**
- .agents/orchestration/TASKS.md

## 위험
- npm install 그대로는 wrangler 가 apps/api 아래에 놓여 루트 배포가 못 찾을 수 있음
- web · admin 실제 배포 · linux CI 설치는 로컬에서 확인 못 함

## 검증 계획
- 새 테스트 없음
- npm ci 뒤 audit · `npm ls ws` · typecheck · 단위 · lint · api dry-run · wrangler dev /health

## 계획과 달라진 점
- lock 에 함께 바뀐 것: miniflare · workerd · undici 등 wrangler 요구 패치 · 새 의존성 · workers-types peer 요구 · blake3-wasm 삭제
- apps/web lock 버전이 package.json 에 뒤처져 있던 것이 함께 맞춰짐
- 루트 배치 유지를 위해 관련 lock 항목만 다시 풂
