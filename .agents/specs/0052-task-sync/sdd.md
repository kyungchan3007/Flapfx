# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `features/tasks/sync.ts`: GitHub 목록 → 행 (테스트) · `GET /tasks`
- `scripts/tasks-sql.ts`: 워크플로용 JSON → SQL 파일 변환
- sync-tasks.yml: API 배포 뒤 · 이슈 열림 · 제목 변경 · 손 실행 때
- 웹: 빌드 때 우리 API · 브라우저에서 `/bff/tasks` 로 한 번 더 (pickTasks)

## 파일 계획
- apps/api/**
- packages/shared/**
- apps/web/src/features/log/**
- apps/web/src/bff/**
- .github/workflows/sync-tasks.yml
- docs/architecture.md

## 위험
- 최근 100개씩 표 통째 교체 · 이슈가 아주 많아지면 나눠야 함
- 머지 직후 배포 끝까지 몇 분은 이전 목록

## 검증 계획
- 변환 테스트 (주인 이슈 · 머지 PR · 이상한 주소 · 이스케이프)
- 로컬 D1 에 실제 목록을 넣고 `/bff/tasks` 확인
- `bash .agents/checks.sh` · 머지 뒤 워크플로 · 운영 확인

## 계획과 달라진 점
- 계획 밖: `apps/web/src/features/log/log.test.ts` 의 GitHub 응답 읽기 테스트를 API 쪽 tasks.test.ts 로 옮겨 더 엄격하게
