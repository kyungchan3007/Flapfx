# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 브랜치 둘 · PR 둘로 동시 진행
  - builder(`task/0459-gate586-code`): 문구 · 한 번만 그리기 회귀 · 스타일 빈 값 · 표 줄 이동 · 홈 링크
  - test(`task/0459-gate586-tests`): 자주 묻는 질문 형식 · 기본 hero 장 · 판정 줄 간격 · 세로 노선 분류와 수정

## 파일 계획
- apps/web/src/**
- packages/ui/src/**
- apps/web/e2e/**
- .agents/e2e-map.json
- .changeset/*.md
- .agents/specs/0459-gate586-fix/**
- .agents/orchestration/TASKS.md

## 위험
- 회귀를 옛 테스트로 잘못 분류해 테스트만 고칠 가능성

## 검증 계획
- 고친 spec 로컬 확인 · CI gate · #586 재실행

## 계획과 달라진 점
- 커밋 기준: 마우스 초점에서는 나타나기를 끝내지 않도록 수정(누르는 도중 줄이 움직여 이동 실패하던 원인)
- 홈 고르기 · 판정 줄 · 세로 노선 · 홈 링크 e2e 를 지금 화면에 맞춤
