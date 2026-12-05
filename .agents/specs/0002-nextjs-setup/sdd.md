# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- create-next-app 기본 구성 · `output: 'export'`
- typecheck 스크립트에 `next typegen` 포함 (Next 16 전역 타입)

## 파일 계획
- package.json
- package-lock.json
- next.config.ts
- tsconfig.json
- eslint.config.mjs
- vitest.config.ts
- src/**
- public/**
- .gitignore
- AGENTS.md
- HANDOFF.md

## 위험
- Quick 게이트는 build 를 돌리지 않아 build 깨짐을 놓칠 수 있음
- 의존성 버전을 기억으로 고르면 취약점 위험

## 검증 계획
- 네 스크립트 각각 실행 · `npm run build`
- `bash .agents/checks.sh` · CI

## 계획과 달라진 점
- 계획 밖: AGENTS.md: Next.js 16 `next dev` 가 안내 블록을 자동으로 써 넣어 미리 커밋
- vitest 3 의 치명 취약점으로 최신 5 로 변경
