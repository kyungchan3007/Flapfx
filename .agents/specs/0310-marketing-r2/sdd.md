# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 그림 주소 고르기 함수(R2 주소 · raw 되돌림 주소) · R2 공개 주소는 shared/site.ts 상수
- 정적 빌드라 브라우저에서 R2 그림 실패 시 raw 로 바꾸는 방식 권장
- 작업 종류 ③: 주소 고르기 단위 테스트

## 파일 계획
- apps/web/src/app/marketing/page.tsx · apps/web/src/features/marketing/** · apps/web/src/shared/site.ts
- apps/web/src/**/*.test.ts(x) (test)
- .agents/specs/0310-marketing-r2/** · .agents/orchestration/TASKS.md

## 위험
- 기록 없음

## 검증 계획
- 주소 고르기 단위 테스트 · typecheck · lint
- CI 에서 `bash .agents/checks.sh` PASS
- main fast-forward 때 함께 나가는 커밋 목록을 회신에

## 계획과 달라진 점
- 기록 없음
