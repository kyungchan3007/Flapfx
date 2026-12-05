# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 판정 문장 · 고정 통화 목록을 shared 도메인에 두고 판정 배지 부품이 두 줄(+ 셋째 줄)로 표시
- 셋째 줄 자리를 늘 잡아 두어 통화를 바꿔도 높이 같게
- builder 가 고정 통화 근거를 먼저 보고 · lead 판단 뒤 구현

## 파일 계획
- apps/web/src/features/currencies/**
- packages/ui/src/** (판정 배지 부품)
- packages/shared/src/domain/** (판정 문장 · 고정 통화 목록이 여기 들어가면)
- docs/domain/** (고정 통화 근거를 적어야 하면)
- apps/web/e2e/** · **/*.test.ts(x) (test)
- .agents/specs/0289-verdict-lines/** · .agents/orchestration/TASKS.md

## 위험
- 근거 없는 통화에 고정 설명을 붙이는 사실 오류

## 검증 계획
- 옛 한 줄 문구 고정 테스트를 새 문구로
- 두 줄 · 셋째 줄 대상 · 통화를 바꿔도 아래 칸 거리 같음 · 가로 넘침 없음 기능 테스트(390 · 1280)
- CI gate PASS

## 계획과 달라진 점
- 고정 통화는 SAR · AED · BHD 세 개로 확정(중앙은행 공식 근거)
