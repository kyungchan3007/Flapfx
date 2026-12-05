# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- import-calc 화면 안에서만 수정
- 요약 줄 · 결과 카드 높이는 폭별로 다르게 (휴대폰은 높이 맞춤 해제)
- 안내 · 오류 자리 min-h 를 두 줄에서 한 줄로

## 파일 계획
- apps/web/src/features/import-calc/**
- apps/web/e2e/**
- .agents/specs/0208-design-calc/**
- .agents/orchestration/TASKS.md

## 위험
- 높이를 바꾸면 0200 의 칸 고정 규칙이 깨질 수 있음: 전후 boundingBox 비교

## 검증 계획
- e2e 두 폭 (값 180 · 200 · 201 · 900 · 빈 값 · 오류) · 미리보기 확인

## 계획과 달라진 점
- 같은 작업에 입력 폼 빈칸 줄이기 추가 (사용자 추가 지적)
