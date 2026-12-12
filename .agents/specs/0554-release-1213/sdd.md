# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- develop 에서 `npm run release:version` → `npm install --package-lock-only`

## 파일 계획
- .changeset/0552-roll-digits-no-text.md · .changeset/0553-home-h1-line.md · .changeset/0556-roll-strip-one-node.md (소비되어 삭제)
- apps/web/package.json · apps/web/CHANGELOG.md
- packages/ui/package.json · packages/ui/CHANGELOG.md
- package-lock.json (보호 파일 · harness-approved 필요)
- .agents/specs/0554-release-1213/**

## 계획 밖 변경 이유

## 위험
- 라벨 전에는 prep 실패 → 사용자 라벨 뒤 다시 돎
- 계산기 스토리 시간 초과는 0556 에서 고침

## 검증 계획
- CI gate
