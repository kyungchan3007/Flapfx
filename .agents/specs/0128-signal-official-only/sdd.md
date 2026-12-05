# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- 신호 조회 쿼리에 공식 출처 조건 추가 · 테스트로 고정

## 파일 계획
- apps/api/src/features/signal/**
- .agents/specs/0128-signal-official-only/**

## 위험
- 다른 목록(환율 · 신호)마다 출처 조건을 따로 두어 한쪽을 놓침 (0098 사례)

## 검증 계획
- signal 테스트 · 운영 /signal 통화 수 확인

## 계획과 달라진 점
- 기록 없음
