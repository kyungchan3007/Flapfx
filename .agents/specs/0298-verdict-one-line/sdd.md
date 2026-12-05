# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 판정 덩어리에서 두 줄 제거 · 셋째 줄 자리는 고정 통화일 때만 렌더
- 카드 아래 기준일 · 출처 줄을 오류 상태에서도 유지, 오류 글은 미리 자리 잡은 별도 줄
- 0289 판정 문장 함수 · 테스트를 새 모습에 맞춤 · 메타 · 구조화 자료의 같은 문장 확인

## 파일 계획
- apps/web/src/features/currencies/**
- packages/shared/src/domain/** (판정 문장 함수)
- apps/web/src/app/** (메타 · 구조화 자료에 같은 문장이 있으면)
- apps/web/e2e/** · **/*.test.ts(x) · .agents/e2e-map.json (test)
- .agents/specs/0298-verdict-one-line/** · .agents/orchestration/TASKS.md

## 위험
- 출처 · 기준일이 화면에서 사라지는 상태가 생기면 FX-01 위반
- builder 보정 커밋 뒤 단위 테스트를 다시 돌리지 않아 gate 가 실패한 전례(0296): 커밋 받을 때마다 단위부터 다시

## 검증 계획
- ③ 기능 테스트: 지운 줄 없음 · 셋째 줄은 세 통화만 · 빈 칸 없음 · 금액이 틀려도 기준일 · 출처 줄 표시 · 오류 글 따로 · 밀림 없음
- 옛 문구 고정 단위 · e2e 맞춤 · CI gate PASS

## 계획과 달라진 점
- 화면에서 쓰지 않게 된 판정 문장 함수(verdictText · verdictSub · verdictLines)와 그 단위 테스트 삭제
