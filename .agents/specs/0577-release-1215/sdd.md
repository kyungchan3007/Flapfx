# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- develop 에서 `npm run release:version` → `npm install --package-lock-only`

## 파일 계획
- .changeset/0572-calc-result.md (소비되어 삭제)
- .changeset/0574-calc-bignum.md (소비되어 삭제)
- .changeset/0575-updates-page.md (소비되어 삭제)
- .changeset/0576-updates-year.md (소비되어 삭제)
- apps/web/package.json
- apps/web/CHANGELOG.md
- package-lock.json (보호 파일 · harness-approved 필요)
- .agents/specs/0577-release-1215/prd.md
- .agents/specs/0577-release-1215/sdd.md

## 계획 밖 변경 이유

## 위험
- 라벨 전에는 prep 실패 → 사용자 라벨 뒤 다시 돎

## 검증 계획
- 작업 종류: 버전 기록만 · 화면 변경 없음 · 새 테스트 없음
- 테스트 위치: CI gate
