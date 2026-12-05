# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- hero-passes.tsx: 내용 없는 장을 div 로 · 주석을 실제 동작에 맞춤
- currency-search.tsx: 목록 id 를 늘 aria-controls 로 · 닫혀도 id 유지

## 파일 계획
- apps/web/src/features/home/hero/**
- apps/web/src/features/currencies/search/**
- apps/web/e2e/**
- .agents/e2e-map.json
- .changeset/*.md
- .agents/specs/0462-a11y-empty-region/**
- .agents/orchestration/TASKS.md

## 위험
- 숨긴 목록이 다른 통화 검색 e2e 에 영향 (role 방식 조회라 영향 없음을 코드로 확인)

## 검증 계획
- 구현 전 새 e2e 실패 확인 → 구현 뒤 통과
- 구현 전후 요소 위치 1280 · 768 · 390 비교
- 범위 밖 spec 은 CI

## 계획과 달라진 점
- 기록 없음
