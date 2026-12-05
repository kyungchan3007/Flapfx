# PRD: 무엇을 · 왜

## 문제
- 단일 Next.js 앱 구조라 디자인 시스템 · API 가 들어갈 자리가 없음

## 목표
- 앱을 `apps/web`(@hav/web) 으로 옮기고 Turborepo 구성 (사용자 결정: 1번 안 · Turborepo)
- 루트 스크립트를 `turbo run …` 으로 · 게이트는 그대로 루트 스크립트 호출
- 공용 tsconfig `packages/config`

## 비목표
- `apps/api` · `packages/ui` · `packages/shared` 생성 없음 (각자 이슈, 가정)

## 애매한 곳
- 작업 순서 디자인 문서 → 모노레포 → 디자인 시스템 (사용자 승인)
- npm workspaces · 이름 `@hav/…` · turbo 2.11.10 (가정)
- eslint 공용 설정은 두 번째 앱이 생길 때 (가정)
- `agentRules: false`: 모노레포에서 `next dev` 가 앱 폴더에 AGENTS.md 를 새로 만들어 끄고 루트에서 손으로 관리 (가정)
- 보호 파일 변경: 사용자 결정으로 승인 · 라벨은 에이전트

## 완료 기준
- turbo 로 typecheck · lint · test · build 통과 · `apps/web/out/` 생성
- `next dev` 가 AGENTS.md 를 만들지 않음
