# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- Hono 앱 · D1 바인딩 · Drizzle 스키마(테이블 3개) · drizzle-kit 마이그레이션
- `/health` 가 DB 연결 확인
- `.agents/protected.txt` 에 API 보호 경로 추가 · docs/architecture.md 갱신

## 파일 계획
- apps/api/**
- package.json
- package-lock.json
- .gitignore
- .agents/protected.txt
- docs/architecture.md

## 위험
- npm workspaces 에서 연속 설치 시 dependencies 누락 (두 번째 반복)

## 검증 계획
- 로컬 D1 마이그레이션 · `wrangler dev` 로 `/health`
- typecheck · test · build(web + api dry-run)
- `bash .agents/checks.sh` · CI

## 계획과 달라진 점
- 게이트 출력 grep 대신 종료 코드로 커밋을 막는 방식으로 변경
