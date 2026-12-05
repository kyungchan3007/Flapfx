# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 문구 위치 대조 뒤 바꿀 파일 목록 보고 · lead 가 두 PR 로 나눔
- 0276: year-bars · destination-table · destination-row · signal-pin · criteria · window-months · emphasis.ts · docs/domain/signal.md · travel-price.md
- emphasis.ts 에 "저렴" 낱말 추가 · 바꾼 목록은 PR 본문에

## 파일 계획
- apps/web/src/features/{home,travel-price,currencies,import-calc,about,intro}/**
- packages/ui/src/** (ruler-chart · emphasis.ts · 그래프 부품)
- packages/shared/src/domain/** (travel.ts 등)
- apps/web/src/app/** (읽기용 글 · 구조화 자료에 같은 문구가 있으면 · 메타 제외)
- docs/domain/** (판정 이름)
- apps/web/e2e/** · **/*.test.ts(x) (test)
- .agents/specs/0276-word-cheap/** · .agents/orchestration/TASKS.md

## 위험
- 강조 낱말 목록을 함께 고치지 않으면 강조 색이 사라짐
- 길어진 문구로 홈 휴대폰 제목 · 말풍선 · 판정 줄이 넘치거나 밀림

## 검증 계획
- 옛 문구 고정 단위 · e2e 를 새 문구로
- 새 e2e word-cheap: 낱말 "쌈 · 비쌈" 없음 · 바꾸지 않는 곳 그대로 · 가로 넘침 없음 · 강조 색
- numberTone 에 "저렴" 사례 추가

## 계획과 달라진 점
- 파일 약 17개를 두 PR(0276 · 0277)로 나눔
- 새 e2e 를 연결표에 넣지 않아 gate 1회 실패 · 연결표에 word-cheap.spec.ts 추가
