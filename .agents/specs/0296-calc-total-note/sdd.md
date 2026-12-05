# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 안내 줄은 calc-tag-top 안 h-14 칸 높이 안에 넣어 밀림 없음
- 요약 띠는 calc-copy 의 summaryLine · 높이 고정 h-14 유지
- 큰 제목은 calcHeadline 문구 변경 · 제목 자리 높이 그대로

## 파일 계획
- apps/web/src/features/import-calc/**
- apps/web/e2e/** · **/*.test.ts(x) · .agents/e2e-map.json (test)
- .agents/specs/0296-calc-total-note/** · .agents/orchestration/TASKS.md

## 위험
- 제목이 두 줄에서 한 줄로 줄며 아래 칸이 올라오는 밀림
- 긴 금액에서 요약 띠 넘침

## 검증 계획
- 합계 안내 줄 · 요약 띠 세 상태 · 큰 제목 · 밀림 없음 기능 테스트(320 · 360 · 390)
- 옛 문구 고정 단위 · e2e 맞춤 · CI gate PASS

## 계획과 달라진 점
- 휴대폰 큰 제목 자리를 두 줄 높이로 미리 잡아 한 줄이어도 아래가 올라오지 않게 함
- 389 미만 좁은 폭은 설명이 두 줄로 꺾여 설명 한 줄 높이를 더 잡음
- builder 보정 커밋 뒤 단위 테스트를 다시 돌리지 않아 gate 1회 실패
