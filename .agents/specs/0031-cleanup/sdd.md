# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- HANDOFF 에 사이트 · API · D1 · 비밀값 · 데이터 · 도메인 상태 기록
- wrangler.jsonc 에 `workers_dev: true` · `preview_urls: false` 명시
- docs/design.md 에 홈 흐름 · 지구본 · 애니메이션 원칙 · 확정 가정
- #10 은 Pages ↔ GitHub 연결로 끝나 닫음

## 파일 계획
- HANDOFF.md
- apps/api/wrangler.jsonc
- docs/design.md

## 위험
- 보호 파일 변경 (사용자 결정으로 승인)

## 검증 계획
- `bash .agents/checks.sh` · CI

## 계획과 달라진 점
- 기록 없음
