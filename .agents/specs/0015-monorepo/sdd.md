# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- src · 설정 파일을 apps/web 으로 이동 · turbo.json 작업 정의
- packages/config 에 공용 tsconfig (루트 tsconfig 없음)
- 보호 목록 경로를 `**/` 로 넓혀 이동한 설정 파일도 보호

## 파일 계획
- package.json
- package-lock.json
- turbo.json
- apps/web/**
- packages/config/**
- src/**
- eslint.config.mjs
- next.config.ts
- tsconfig.json
- vitest.config.ts
- .gitignore
- AGENTS.md
- .agents/protected.txt

## 위험
- 보호 목록이 루트 경로만 잡으면 이동 뒤 보호가 풀림
- 필수 검사가 없으면 GitHub 자동 머지가 CI 를 기다리지 않음

## 검증 계획
- turbo 네 작업 실행 · `next dev` AGENTS.md 생성 여부 직접 확인
- `bash .agents/checks.sh` · CI 확인 뒤 직접 머지

## 계획과 달라진 점
- 자동 머지 대신 CI 확인 뒤 직접 머지
