# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 먼저 사실 확인(docs/domain 규칙 · 응답 자릿수 · 엔화 값 출처) 뒤 lead 판단
- 통화 상세의 모든 환율 표기가 같은 표기 함수(rateText)를 쓰도록 모음
- 홈 표기 함수는 그대로

## 파일 계획
- apps/web/src/features/{currencies,home}/**
- packages/shared/src/domain/** (환율 표기 함수가 여기 있으면)
- packages/ui/src/** (숫자 부품)
- docs/domain/** (표기 규칙을 적어야 하면)
- apps/web/e2e/** · **/*.test.ts(x) (test)
- .agents/specs/0287-rate-decimals/** · .agents/orchestration/TASKS.md

## 위험
- 표기 자릿수가 바뀌면 큰 숫자 글자판의 칸 수가 달라져 밀림 발생 가능
- 0 덧붙임이 받지 않은 값을 지어내는 것으로 보일 여지(최종 규칙에서 0 생략으로 해소)

## 검증 계획
- 단위 테스트: 정정 규칙 사례(1,331 · 1,459.6 · 833.73 · 7.3)
- 새 e2e rate-decimals: 통화 상세 한 화면 한 형식 · 기간 바꿔도 같음 · 큰 숫자와 말풍선 값 일치 · 홈 그대로 · 좁은 폭 한 줄 · 가로 넘침 없음

## 계획과 달라진 점
- 처음 구현(소수 둘째 자리 고정 · 0 덧붙임)을 사용자 정정 규칙으로 같은 PR 안에서 다시 고침
- 그래프 끝 말풍선도 같은 표기 대상에 포함
