# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- import-calc 화면 배치를 grid `items-stretch` 로 재구성
- 휴대폰은 결과 칸 최소 높이 고정 · 넘치는 글은 칸 안에서
- 예시 값은 달러 환율이 있을 때만 채움

## 파일 계획
- apps/web/src/features/import-calc/**
- apps/web/e2e/**
- .agents/specs/0200-calc-layout/**
- .agents/orchestration/TASKS.md

## 위험
- 문구 길이에 따라 칸 높이가 변해 아래가 밀릴 수 있음

## 검증 계획
- 단위 · e2e (순서 · 예시 · 위치 고정) · 미리보기 390 · 1366

## 계획과 달라진 점
- 기록 없음
