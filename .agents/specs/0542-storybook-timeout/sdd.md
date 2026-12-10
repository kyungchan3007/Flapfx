# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- checks.yml 의 `storybook:` 작업에 `timeout-minutes: 15` 한 줄 (runs-on 아래)

## 파일 계획
- builder: .github/workflows/checks.yml (보호 파일 · harness-approved 필요)
- test: 없음 (CI 설정 한 줄 · 이 PR 의 storybook 실행이 그대로 통과하면 확인)
- lead: .agents/specs/0542-storybook-timeout/**

## 계획 밖 변경 이유

## 위험
- 라벨 전에는 prep 실패 → 사용자 라벨 뒤 다시 돎

## 검증 계획
- CI gate · storybook 작업이 15분 안에 끝남
