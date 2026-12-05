# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 0268(tap-44) 머지 뒤 최신 develop 에서 시작
- 공용 초점 규칙을 tokens.css 또는 globals.css 에 하나로 두고, 면 표시(data 속성 · 클래스)로 흰 고리 구분
- 부품별 outline · ring 값 제거
- 디자인 PR(`design` 라벨) · gate 통과 즉시 develop 머지

## 파일 계획
- packages/ui/src/** (tokens.css · form · layout 부품)
- apps/web/src/app/globals.css
- apps/web/src/shared/**
- apps/web/src/features/{home,currencies,travel-price,import-calc,intro,about}/**
- apps/web/e2e/** · apps/web/src/**/*.test.ts(x) · docs/design-tests-pending.md (test)
- .agents/specs/0269-focus-ring/** · .agents/orchestration/TASKS.md

## 위험
- 값을 고정한 @design 테스트가 한꺼번에 깨질 수 있음
- 넘침을 자르는 칸에서 바깥 고리가 잘림

## 검증 계획
- 구현 전 지금 상태 사실 대조
- CI 에서 `bash .agents/checks.sh` PASS · 표시 없는 테스트가 깨지면 test 가 수정

## 계획과 달라진 점
- 0268 머지 CI 에서 생긴 홈 year-link 흔들림 수정 커밋(0fc0d172)을 이 브랜치로 옮김(cherry-pick)
