# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 카드 링크: `actions/workflows/checks.yml?query=branch:main`
- 워크플로 `name:` 을 한국어로 · `workflow_run` 이 이름으로 잇는 곳(deploy-api, sync-tasks)도 함께 변경
- README 세부 내용에 접기 블록 하나 (표 없이 불릿)
- 게이트는 ALLOW_PROTECTED=1 로 실행

## 파일 계획
- .agents/specs/0179-actions-names/**
- .github/workflows/*.yml
- apps/web/src/features/log/components/status-board.tsx
- apps/web/src/shared/actions-names.test.ts
- README.md

## 위험
- workflow_run 은 이름 문자열로 이어져 이름만 바꾸면 배포가 조용히 끊김: 테스트로 막음

## 검증 계획
- 단위 테스트(이름 · 연결 · 링크 · README)
- 머지 뒤 이어지는 배포 실행 확인

## 계획과 달라진 점
- 기록 없음
