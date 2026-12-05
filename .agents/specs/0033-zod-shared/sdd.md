# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `packages/shared` 새 패키지에 스키마 · 타입
- API 라우트는 `validate()`(zValidator 감싼 것)로 요청 검사
- 응답은 공용 스키마 타입으로 반환 (`const body: FxLatest = …`)
- 수출입은행 · Frankfurter · 세계은행 응답을 zod 로 읽음

## 파일 계획
- packages/shared/**
- apps/api/**
- package.json
- package-lock.json

## 위험
- npm workspaces 에서 빈 dependencies 를 둔 패키지에 `-D` 설치 뒤 의존성이 빠지는 문제 (세 번째 반복)

## 검증 계획
- 공용 스키마 테스트 7개 · API 테스트 43개 (검사 실패 응답 모양 포함)
- `bash .agents/checks.sh` · CI

## 계획과 달라진 점
- 작업 기록보다 코드를 먼저 써 게이트가 계획 밖 21개로 잡음 → 기록 먼저 작성 순서로 바로잡음
