# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 훅(activity.mjs): 따옴표 · heredoc 글을 빼고 분류 · 머지 · PR 만듦 · 올림을 먼저 판정 · 마지막 작업 번호를 .tmp 에 3시간 기억해 배포 기록에 붙임
- 화면(stage.ts): 작업 번호 없는 배포 기록은 바로 앞 작업으로 셈
- sync-tasks.yml: PR 이 main 에 머지되면 바로 동기화
- sync.ts: PR 제목 두 모양 모두 읽음

## 파일 계획
- .agents/scripts/activity.mjs
- .agents/scripts/harness.test.mjs
- .github/workflows/sync-tasks.yml
- apps/web/src/features/log/**
- docs/design.md
- apps/api/src/features/tasks/**

## 위험
- 보호 파일 변경 (라벨 승인)

## 검증 계획
- 테스트: 한 명령 커밋 · 올림 · PR 분류 · 설명 속 checks.sh 무시 · 머지 뒤 작업 번호 · 실제 기록 순서 · 제목 두 모양
- `bash .agents/checks.sh` · 운영 단계 이동 확인

## 계획과 달라진 점
- 계획 밖: 보호 파일 activity.mjs · harness.test.mjs · sync-tasks.yml 변경 (원인 1 ~ 3) · harness-approved 라벨로 승인
- 머지 뒤 확인 중 PR 제목 모양 문제(원인 4)를 찾아 sync.ts 수정 추가
