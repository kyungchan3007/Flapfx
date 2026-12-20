# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- lint: `apps/api/eslint.config.mjs` 에 `no-restricted-syntax` 추가 (공통 설정 `packages/config` 는 보호 파일이라 건드리지 않음 · 이 규칙은 API 에만 필요)
  - 검사기 없이 `c.req.valid("query")` 를 부르는 것은 타입 검사가 이미 막음
- 실행: `cached()` 가 처리기 앞뒤의 검사 결과를 비교 · 달라졌으면(뒤에서 검사함) 저장하지 않음

## 파일 계획
- .agents/specs/0626-cache-guard/**
- apps/api/eslint.config.mjs
- apps/api/src/db/cache.ts
- apps/api/src/db/cache.test.ts
- apps/api/src/shared/http/no-raw-query.test.ts
- .changeset/0626-cache-guard.md

## 위험
- 정상 경로가 저장되지 않는 것 → 기존 캐시 테스트가 그대로 통과하는지 확인

## 검증 계획
- 작업 종류: 동작 · 단위 테스트
- 실제 경로 파일에 어긴 코드를 잠깐 넣어 lint 실패 확인 뒤 되돌림

## 허점
- 새 규칙을 주석으로만 남기면 다음 사람이 놓침 · 규칙을 만들 때 검사도 같이 넣음
