# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- develop 에서 `npm run release:version` → `npm install --package-lock-only`

## 파일 계획
- .changeset/0566-ga4-pages.md (소비되어 삭제)
- apps/api/package.json · apps/api/CHANGELOG.md
- packages/shared/package.json · packages/shared/CHANGELOG.md
- package-lock.json (보호 파일 · harness-approved 필요)
- .agents/specs/0567-release-api-1214/**

## 계획 밖 변경 이유

## 위험
- 라벨 전에는 prep 실패 → 사용자 라벨 뒤 다시 돎

## 검증 계획
- CI gate
