# 0468 패치(보안): wrangler 올려 ws 취약점 수정 (Quick · #538)

요청: [request.md](request.md)

## 고칠 것
- `apps/api/package.json` wrangler `^4.154.0` → `^4.171.0` · `npm install` 로 lockfile 갱신
- ws 8.23.0 이상 (`npm ls ws`) · `npm audit` 높음 0건
- 다른 패키지 버전은 올리지 않음 · lockfile 에 다른 변경이 섞이면 이유를 여기에
- 보호 파일: `package-lock.json` 은 사용자 승인(request.md "오케이") · `wrangler.jsonc` · workflows 는 바꾸지 않음 (바꿔야 하면 멈춤)

## 파일 계획
- apps/api/package.json
- package-lock.json
- .agents/specs/0468-wrangler-sec/**
- .agents/orchestration/TASKS.md

## 확인 (test · 새 테스트 없음)
- API 타입 검사 · 단위 · 빌드(dry-run 또는 CI API 빌드 단계) · `wrangler dev` 한 번 · `npm audit`
