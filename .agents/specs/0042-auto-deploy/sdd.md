# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- deploy-api.yml: `workflow_run`(main 게이트 완료) → D1 마이그레이션 → Worker 배포
- rebuild-site.yml: 평일 예약으로 Pages 배포 훅 호출
- 비밀값: `CLOUDFLARE_API_TOKEN` · `CLOUDFLARE_ACCOUNT_ID` · `PAGES_DEPLOY_HOOK`
- docs/architecture.md 배포 흐름 갱신

## 파일 계획
- .github/workflows/deploy-api.yml
- .github/workflows/rebuild-site.yml
- docs/architecture.md

## 위험
- 보호 파일 변경 (사용자 결정으로 승인)
- 예약 실행 지연

## 검증 계획
- 워크플로 YAML 문법 확인
- `bash .agents/checks.sh` · CI · 비밀값 등록 뒤 workflow_dispatch

## 계획과 달라진 점
- 기록 없음
