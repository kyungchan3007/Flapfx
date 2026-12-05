# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `apps/api/wrangler.jsonc` 의 D1 바인딩에 database_id 기입
- `wrangler d1 list` 로 같은 id 의 `hav-db` 존재 확인

## 파일 계획
- apps/api/wrangler.jsonc

## 위험
- 보호 파일 변경 (사용자 결정으로 승인)

## 검증 계획
- `wrangler d1 list` 결과 대조
- `bash .agents/checks.sh` · CI

## 계획과 달라진 점
- 기록 없음
