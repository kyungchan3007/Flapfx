# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 초점 가두기 · inert · Esc 처리 로직을 intro 도메인 폴더 안 훅으로 둠(tsx 에 로직 없음)
- 닫힌 뒤 초점은 `main#main` 또는 hero 검색

## 파일 계획
- apps/web/src/features/intro/**
- apps/web/src/app/**
- apps/web/e2e/**
- .agents/e2e-map.json
- .changeset/*.md
- .agents/specs/0460-a11y-intro-focus/**
- .agents/orchestration/TASKS.md

## 위험
- 인트로 모션 중간 단계 · 자동 종료 경로에서 초점이 어긋날 가능성

## 검증 계획
- 기존 intro e2e 에 초점 검사 추가
- 구현 전 새 검사 FAIL 확인 뒤 구현 후 통과 확인
- 초점 보임 · 낭독기 이름 · 움직임 줄이기 상태에서도 동일

## 계획과 달라진 점
- 로딩 중 보이지 않는 요소의 inert 처리 추가(builder 발견 · lead 판단)
- 확인하지 않은 경로: 3~5단계 Tab · 끝 장면 중 Esc · 자동 종료 뒤 초점 · 초점선 보임 · 높이 변화
