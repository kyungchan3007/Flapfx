# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- 작업 폴더의 plan.md · prd.md 에서 "## 애매한 곳" 목록을 읽어 확인됨 · 가정으로 나눔
- 일지 목록 칸에 점 색으로 구분해 표시 · 머지 기록이 없을 때 문구 변경

## 파일 계획
- apps/web/src/features/log/journal.ts
- apps/web/src/features/log/journal.test.ts
- apps/web/src/features/log/journal-read.ts
- apps/web/src/features/log/journal-list.tsx
- docs/domain/build-log.md
- .agents/specs/0103-journal-assumptions/**

## 위험
- 로컬 빌드 전 fetch 캐시를 지우지 않으면 예전 응답으로 빌드됨 (이번에도 세 번째로 놓침)

## 검증 계획
- 단위 테스트(journal.test.ts) · 로컬 빌드 뒤 e2e
- bash .agents/checks.sh

## 계획과 달라진 점
- 캐시 삭제와 빌드를 한 줄 명령으로 묶어 쓰기로 함
