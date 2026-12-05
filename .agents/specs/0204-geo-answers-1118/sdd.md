# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 질문마다 웹 검색 한 번 · found(결과에 flapfx.com) · cited(답의 출처) 기록
- 운영 요청에는 `Flapfx-Verify: 1` 머리글
- PR 본문 · #157 댓글 초안은 로컬 .tmp 에 두고 lead 에게 넘김

## 파일 계획
- apps/api/data/geo-answers/2026-11-18.json
- .agents/specs/0204-geo-answers-1118/**
- .tmp/ 의 PR 본문 · #157 댓글 초안 (커밋하지 않음)

## 위험
- 세션 검색 결과는 실행마다 달라질 수 있음

## 검증 계획
- 결과 파일 형식 · 게이트

## 계획과 달라진 점
- .agents/orchestration/TASKS.md: lead 가 작업 보드 줄 갱신 (계획 밖 변경 이유에 기록)
