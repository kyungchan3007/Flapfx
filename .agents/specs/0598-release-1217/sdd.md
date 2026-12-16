# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- develop 에서 `npm run release:version` → `npm install --package-lock-only`

## 파일 계획
- .changeset/ 변경 기록 15건 (소비되어 삭제)
- apps/web/package.json · apps/web/CHANGELOG.md
- apps/api/package.json · apps/api/CHANGELOG.md
- packages/ui/package.json · packages/ui/CHANGELOG.md
- packages/shared/package.json · packages/shared/CHANGELOG.md
- package-lock.json (보호 파일 · harness-approved 필요)
- .agents/specs/0598-release-1217/prd.md
- .agents/specs/0598-release-1217/sdd.md

## 계획 밖 변경 이유

## 위험
- 라벨 전에는 prep 실패 → 사용자 라벨 뒤 다시 돎
- 0590 반복 호출 제한은 변경 기록이 없어 api 기록에 빠짐

## 검증 계획
- 작업 종류: 버전 기록만 · 화면 변경 없음 · 새 테스트 없음
- 테스트 위치: CI gate
