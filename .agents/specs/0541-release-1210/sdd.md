# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- develop 에서 `npm run release:version` → 잠금 파일 버전 맞춤(`npm install --package-lock-only`)
- 머지 뒤 release:cut · main PR 은 claude-desktop

## 파일 계획
- .changeset/*.md (소비되어 삭제 · 11개)
- apps/web/package.json · apps/web/CHANGELOG.md
- apps/api/package.json · apps/api/CHANGELOG.md
- packages/ui/package.json · packages/ui/CHANGELOG.md
- package-lock.json
- .agents/specs/0541-release-1210/**

## 계획 밖 변경 이유

## 위험
- 잠금 파일 버전 누락 시 lockfile 검사 실패 → 같은 커밋에 포함

## 검증 계획
- CI gate
