# 0468 패치(보안): wrangler 올려 ws 취약점 수정 (Quick · #538)

작업 의도: [prd.md](prd.md) · [sdd.md](sdd.md)

## 고칠 것
- `apps/api/package.json` wrangler `^4.154.0` → `^4.171.0` · `npm install` 로 lockfile 갱신
- ws 8.23.0 이상 (`npm ls ws`) · `npm audit` 높음 0건
- 다른 패키지 버전은 올리지 않음 · lockfile 에 다른 변경이 섞이면 이유를 여기에
- 보호 파일: `package-lock.json` 은 사용자 승인(request.md) · `wrangler.jsonc` · workflows 는 바꾸지 않음 (바꿔야 하면 멈춤)

## lockfile 에 같이 바뀐 것 (이유)
- miniflare · workerd(플랫폼별) · kv-asset-handler · undici 패치: wrangler 4.171.0 이 요구
- 새 항목 cloudflare SDK · devtools-protocol · dotenv 등: wrangler 4.171.0 의 새 의존성
- `@cloudflare/workers-types` 5.20261028.1 → 5.20261202.1: wrangler 4.171.0 의 peer 요구 (package.json 범위는 그대로)
- blake3-wasm 삭제: 새 wrangler 가 쓰지 않음
- apps/web 버전 1.7.0 → 1.8.0: develop 의 lock 이 package.json 에 뒤처져 있던 것이 npm install 로 맞춰짐
- `npm install` 그대로는 wrangler 가 apps/api 아래에 놓여, 루트에서 부르는 `npx wrangler`(사이트 · 어드민 배포)가 못 찾을 수 있음 → 관련 lock 항목만 다시 풀어 루트 배치 유지

## 파일 계획
- apps/api/package.json
- package-lock.json
- .agents/specs/0468-wrangler-sec/**
- .agents/orchestration/TASKS.md

## 확인 (test · 새 테스트 없음)
- API 타입 검사 · 단위 · 빌드(dry-run 또는 CI API 빌드 단계) · `wrangler dev` 한 번 · `npm audit`

## 확인 기록 (test · e590df5d)
- npm ci 뒤 audit 0 · ws 8.23.1 · wrangler 4.171.0 루트 .bin · typecheck · 단위 전부 · lint · api dry-run · wrangler dev /health 200
- 안 본 것: web · admin 실제 배포 · linux CI 설치
