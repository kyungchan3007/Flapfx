# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- develop 에서 `npm run release:version` → 잠금 파일 버전 맞춤(`npm install --package-lock-only`)
- 머지 뒤 이 시점을 `npm run release:cut` 으로 release/2026-12-09-2 로 떼어 main PR

## 파일 계획
- .changeset/*.md (소비되어 삭제)
- apps/web/package.json · apps/web/CHANGELOG.md
- apps/api/package.json · apps/api/CHANGELOG.md
- packages/shared/package.json · packages/shared/CHANGELOG.md
- packages/ui/CHANGELOG.md
- package-lock.json
- .agents/specs/0529-release-1209-2/**

## 계획 밖 변경 이유

## 위험
- 잠금 파일 버전 누락 시 lockfile 검사 실패 → 같은 커밋에 포함

## 검증 계획
- CI gate

## 허점
-
