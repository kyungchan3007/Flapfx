# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- REPO_URL 을 `shared/site.ts` 로 이동
- 여행지 칸: 투명도 대신 테두리 빛 · 조금 작게
- 글 안 링크에 밑줄
- `client-boundary.test.ts`: 서버 파일이 "use client" 파일에서 컴포넌트가 아닌 값을 가져오면 실패

## 파일 계획
- apps/web/src/shared/site.ts
- apps/web/src/shared/client-boundary.test.ts
- apps/web/src/features/log/task-desks.tsx
- apps/web/src/features/log/journal-list.tsx
- apps/web/src/features/log/log-page.tsx
- apps/web/src/features/home/home.tsx
- apps/web/src/features/home/trip-scenes.tsx
- .agents/specs/0092-a11y-fixes/**

## 위험
- 기록 없음

## 검증 계획
- 고치기 전 코드에서 경계 테스트가 두 곳을 잡는지 확인
- 로컬 빌드 Lighthouse · 링크 href 확인
- `bash .agents/checks.sh`

## 계획과 달라진 점
- 기록 없음
