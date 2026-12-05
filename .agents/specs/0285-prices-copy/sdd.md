# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 여행 물가 문구 · 표시 조건 수정 · 지운 자리의 줄 높이 · 정렬 유지
- 소개 물가 항목에 대만 제외 사유 한 문장
- 글자판은 자릿수만큼 칸을 그리고 첫 칸 폭 고정 · 자릿수 변화(두 자리 ↔ 세 자리) 처리

## 파일 계획
- apps/web/src/features/{travel-price,about}/**
- packages/ui/src/** (글자판 부품이 바뀌어야 하면)
- packages/shared/src/domain/** (문구가 여기 있으면)
- apps/web/e2e/** · **/*.test.ts(x) · .agents/e2e-map.json (test)
- .agents/specs/0285-prices-copy/** · .agents/orchestration/TASKS.md

## 위험
- 글자판 칸 수가 바뀔 때 옆 칸 · 값 줄이 밀릴 가능성
- 지운 표기 자리로 줄 높이 · 정렬 어긋남

## 검증 계획
- 옛 문구 · 정거장 번호 · "환율 없음" · 글자판 세 칸 고정 단위 테스트를 새 상태로
- 새 e2e prices-tiles: 자릿수만큼 칸 · 자릿수 바뀔 때 굴러가고 밀리지 않음 · 빠르게 두 번 눌러도 정리

## 계획과 달라진 점
- 글자판 항목은 빼지 않고 구현(자릿수 증감 처리 커밋 추가)
