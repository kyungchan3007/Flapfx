# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- turbo.json build 작업: `passThroughEnv: [CF_PAGES, CF_PAGES_BRANCH]` (캐시 열쇠 제외)
- `env: [TRIPFX_API_URL]` (API 주소가 바뀌면 다시 빌드)

## 파일 계획
- turbo.json
- .agents/specs/0078-turbo-env/**

## 위험
- 보호 파일 변경 (사용자 결정으로 승인)

## 검증 계획
- `CF_PAGES=1 CF_PAGES_BRANCH=main npx turbo run build --filter=@hav/web --force` 로 고치기 전 · 뒤 비교
- `ALLOW_PROTECTED=1 bash .agents/checks.sh`

## 계획과 달라진 점
- 기록 없음
