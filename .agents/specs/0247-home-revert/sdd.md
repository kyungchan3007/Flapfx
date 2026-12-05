# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 화면 3 파일 · e2e 3 파일을 `3bd4a14` 내용으로
- builder 가 화면 · test 가 e2e 를 각각 한 커밋

## 파일 계획
- apps/web/src/features/home/components/hero-section.tsx
- apps/web/src/features/home/components/home.tsx
- apps/web/src/features/home/components/ticket.tsx
- apps/web/e2e/home-fix-0217.spec.ts
- apps/web/e2e/home-redesign.spec.ts
- apps/web/e2e/home.spec.ts
- .agents/orchestration/TASKS.md

## 위험
- 다른 작업이 같은 홈 파일을 바꿨으면 함께 되돌아갈 수 있음: 커밋 이력으로 확인

## 검증 계획
- e2e(home · home-redesign · home-fix-0217) 로컬 실행 · 1280 가운데 정렬 확인

## 계획과 달라진 점
- 기록 없음
