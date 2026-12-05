# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 각 작업의 PR 번호(#388 ~ #400)와 머지 상태를 보고 작업표 줄 추가.

## 파일 계획
- .agents/orchestration/TASKS.md
- .agents/specs/0342-day-wrap-1124/**

## 위험
- 작업표만 고치는 PR 도 작업 폴더가 없으면 gate 실패.

## 검증 계획
- CI gate.

## 계획과 달라진 점
- 처음 PR 에 작업 폴더를 빠뜨려 gate 실패 · 폴더를 더해 다시 올림.
