# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `airfare-calendar.css` 의 `.af-card` 에 휴대폰 폭 미디어 규칙으로 border 0 · background none · padding 0
- CSS 한 파일이라 디자인 PR(`design` 라벨) · builder 는 0260 다음 순서

## 파일 계획
- apps/web/src/features/travel-price/components/airfare-calendar.css
- apps/web/e2e/** (test · 깨진 것만)
- docs/design-tests-pending.md (생기면)
- .agents/specs/0263-airfare-mobile-no-outer/** · .agents/orchestration/TASKS.md

## 위험
- 적용 폭을 잘못 고르면 넓은 화면까지 바뀜

## 검증 계획
- 가로 넘침 없음(사용자 조건) 확인 · 깨진 기능 테스트 확인
- CI 에서 `bash .agents/checks.sh` PASS

## 계획과 달라진 점
- 기록 없음
