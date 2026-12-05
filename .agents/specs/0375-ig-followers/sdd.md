# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 수집 스크립트에 팔로워 수 수집 · 기존 계정 값 줄로 저장.
- 게시물 지표는 한 요청이 실패하면 지표별로 다시 부르기 · 오류 로그에 지표 이름 · 코드.
- 응답 계약에 팔로워 수 칸 · 어드민 계정 칸에 팔로워 표시.
- 작업 종류 ③(숫자): 테스트 먼저(test) → builder.

## 파일 계획
- apps/api/scripts/ig-insights.ts · apps/api/scripts/ig-insights 관련 lib(apps/api/src/** 안 인스타 계산)
- packages/shared/src/** (인스타 계약에 팔로워 수가 필요하면)
- apps/admin/src/features/instagram/**
- *.test.ts · apps/admin/e2e/** (test)
- .agents/specs/0375-ig-followers/** · .agents/specs/0376-search-engine-api/** · .agents/orchestration/TASKS.md

## 위험
- 지표별 다시 부르기로 API 호출 수 증가.
- 비밀값이 오류 로그에 섞일 수 있음.

## 검증 계획
- 단위: 팔로워 수 · 지표별 다시 부르기 · 어드민 팔로워 칸.
- bash .agents/checks.sh PASS.

## 계획과 달라진 점
- 다시 부르기 테스트의 가짜 응답을 지표 이름 기준으로 고침.
