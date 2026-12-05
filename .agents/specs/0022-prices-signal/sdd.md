# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- prices 슬라이스: 세계은행 수집 (쪽 나뉨 · 아카이브 오류 처리) · 월 Cron
- signal 슬라이스: `fx_rates` 90일 창으로 백분위 계산
- 실행 기록 · 관리 토큰 확인을 `db/runs.ts` · `admin.ts` 로 모음
- Cron 두 개를 코드 상수와 wrangler.jsonc 일치 테스트로 묶음
- 도메인 문서 signal.md · travel-price.md

## 파일 계획
- apps/api/**
- docs/domain/signal.md
- docs/domain/travel-price.md

## 위험
- 공휴일에 수출입은행 실패 시 예비 출처 값이 들어갈 수 있음 · 이번 백필도 키 없이 진행

## 검증 계획
- 테스트 41개 (물가 읽기 · 아카이브 오류 · 쪽 나뉨 · 신호 경계 · 90일 창 · 80% · Cron 일치)
- 로컬 실제 백필 · 물가 수집 · 신호 · 월 Cron 실행
- `bash .agents/checks.sh` · CI

## 계획과 달라진 점
- 기록 없음
