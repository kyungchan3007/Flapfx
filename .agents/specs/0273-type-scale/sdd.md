# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- tokens.css 에 11단계 토큰 추가 · 줄 높이는 비율 유지
- 0273: 토큰 + 공용 부품(ruler-chart · pick-trip · line-chart · month-bars) + 여행 타이밍(airfare-calendar.css · flights-page · window-months)
- 0274: 여행 물가 + 인트로 · 0275: 통화 상세 + 홈 + 직구
- 디자인 PR(design 라벨)

## 파일 계획
- packages/ui/src/** (tokens.css · 부품)
- apps/web/src/shared/**
- apps/web/src/features/{home,currencies,travel-price,import-calc,intro,about}/**
- apps/web/src/app/globals.css
- apps/web/e2e/** · apps/web/src/**/*.test.ts(x) · packages/ui/src/**/*.test.ts(x) · docs/design-tests-pending.md (test)
- .agents/specs/0273-type-scale/** · .agents/orchestration/TASKS.md

## 위험
- 줄바꿈 변화로 겹침 · 넘침
- 크기를 고정한 @design 테스트가 미뤄 둔 목록에 쌓임 · 표시 없는 테스트 깨지면 멈춤

## 검증 계획
- 토큰 값 단위 테스트를 새 단계로(도시 34 → 36 · 강조 숫자 26 → 28 · 줄 높이 비율 유지)
- 기존 min-12 · 가로 넘침 e2e 로 확인

## 계획과 달라진 점
- 파일 22개를 세 PR(0273 · 0274 · 0275)로 나눔
- focus-ring 달력 검사의 병렬 실행 흔들림을 함께 손봄(키보드 초점이 아닌 요소는 건너뜀)
- 허점: design 라벨을 달고 열었는데 첫 gate 가 디자인 PR 아님으로 판정(라벨 반영 시점 문제로 보임 · 더 엄격한 쪽이라 통과)
