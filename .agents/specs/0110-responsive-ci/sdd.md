# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- 반응형 전용 Playwright 설정 · 테스트 폴더 분리
- 워크플로 실행 시점: 머지 뒤(배포 5분 대기) · 매일 한 번 · 손으로

## 파일 계획
- apps/web/e2e-responsive/**
- apps/web/playwright.responsive.config.ts
- apps/web/package.json
- .github/workflows/responsive.yml (보호 파일 · harness-approved 라벨)
- .agents/specs/0110-responsive-ci/**

## 위험
- 문제가 머지 뒤에야 드러남
- 보호 파일 변경이라 사람 승인 필요

## 검증 계획
- 로컬 크롬 · 사파리 프로젝트로 운영 사이트 점검
- 머지 뒤 CI 실행 결과 확인

## 계획과 달라진 점
- 기록 없음
