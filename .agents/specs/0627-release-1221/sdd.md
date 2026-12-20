# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- develop 에서 `npm run release:version` → `npm install --package-lock-only`

## 파일 계획
- .changeset/ 변경 기록 2건 (소비되어 삭제)
- apps/api/package.json · apps/api/CHANGELOG.md
- package-lock.json (보호 파일 · harness-approved 필요)
- .agents/specs/0627-release-1221/prd.md
- .agents/specs/0627-release-1221/sdd.md

## 계획 밖 변경 이유

## 위험
- 잠금 파일에 버전 숫자 말고 다른 변경이 섞이는 것 → 커밋 전 diff 로 확인

## 검증 계획
- 작업 종류: 버전 기록만 · 화면 변경 없음 · 새 테스트 없음
- 테스트 위치: CI gate
