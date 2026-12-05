# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 기존 "무엇 · 무엇 · Flapfx" 줄임 형식 유지(긴 줄표 대신 " · ")
- 각 페이지 metadata 의 title · description 만 수정
- 운영 화면 문구 변경이라 `.changeset` 에 `"@hav/web": patch`

## 파일 계획
- apps/web/src/app/{prices,calc,about}/page.tsx · apps/web/src/app/currencies/layout.tsx · apps/web/src/app/currencies/[code]/page.tsx (builder)
- .changeset/*.md (builder)
- 제목 · 설명을 고정한 기존 테스트 (test · 깨질 때만)
- .agents/specs/0319-seo-titles/**
- .agents/orchestration/TASKS.md

## 위험
- 제목 · 설명을 고정한 기존 테스트가 깨질 수 있음: test 가 고침

## 검증 계획
- CI 에서 `bash .agents/checks.sh` PASS
- 길이 범위 · 사실 대조는 lead 가 PR 전 확인

## 계획과 달라진 점
- 기록 없음
