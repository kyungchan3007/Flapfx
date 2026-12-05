# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 모서리 단계를 토큰으로 두고 대상 파일의 값을 가장 가까운 단계로 교체
- 이 PR 은 UI 공용 6파일(line-chart · month-bars · pick-trip · trip-switcher · nav-bar · tooltip)과 인트로 4파일(boarding-pass · bubble-budget · bubble-gate · intro)
- 디자인 PR(design 라벨)

## 파일 계획
- packages/ui/src/** (tokens.css · 부품)
- apps/web/src/shared/** · apps/web/src/app/globals.css
- apps/web/src/features/{home,currencies,travel-price,import-calc,intro,about}/**
- apps/web/e2e/** · **/*.test.ts(x) · docs/design-tests-pending.md (test)
- .agents/specs/0278-radius-six/** · .agents/orchestration/TASKS.md

## 위험
- 모서리 값을 고정한 @design 테스트가 미뤄 둔 목록에 쌓임
- 팝업 그림자 예외 등 예전 결정과 부딪치는 테스트

## 검증 계획
- CI 에서 `bash .agents/checks.sh` PASS 확인
- 깨진 @design 테스트는 목록에 쌓고 개수 · 이름 보고 · 표시 없는 테스트는 의도된 값인지 가려 맞춤

## 계획과 달라진 점
- 파일 26개를 세 PR(0278 · 0279 · 0280)로 나눔
