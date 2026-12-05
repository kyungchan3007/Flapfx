# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 빌드 때 `.agents/specs/NNNN-*/` 의 request.md · plan.md · trace.md "## 허점" 읽기 (LOG-01)
- 이메일 · 토큰 모양 가림 (LOG-04)
- 제목 순서: 머지된 PR 이름 → 이슈 이름 → 계획 첫 마디
- "더 보기" 는 details (자바스크립트 없음)

## 파일 계획
- apps/web/src/features/log/journal.ts
- apps/web/src/features/log/journal.test.ts
- apps/web/src/features/log/journal-read.ts
- apps/web/src/features/log/journal-list.tsx
- apps/web/src/features/log/log-page.tsx
- apps/web/src/app/log/page.tsx
- docs/domain/build-log.md
- .agents/specs/0090-work-journal/**

## 위험
- 가림 규칙이 정상 글을 잘못 가릴 수 있음 → 실제 작업 폴더 전체로 확인

## 검증 계획
- journal 단위 테스트
- 실제 작업 폴더 58개로 가림 오판 확인
- 로컬 빌드 1280 · 375 화면 · `bash .agents/checks.sh`

## 계획과 달라진 점
- 계획 첫 줄 제목이 너무 길어 첫 마디만 사용
