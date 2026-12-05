# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- job env 에 세 키를 secrets 에서 받음
- `wrangler deploy` 뒤 키마다 값이 있으면 `printf '%s' "$값" | npx wrangler secret put 이름`, 없으면 건너뜀 · 요약에는 "넣음/없음" 만
- 변경 감지 경로에 `.github/workflows/deploy-api.yml` 추가 (지금은 apps/api · packages/shared · package-lock.json 변경만 배포)

## 파일 계획
- .agents/specs/0166-worker-keys/**
- .github/workflows/deploy-api.yml

## 위험
- 보호 파일 변경 · 사람 승인 필요
- 값이 로그에 새어 나갈 위험 (printf 파이프로 방지)

## 검증 계획
- bash .agents/checks.sh (보호 파일 검사 제외)
- 머지 뒤 배포 실행 요약에서 키 단계 결과 확인

## 계획과 달라진 점
- 0163 PR 에서 별도 PR 로 분리
