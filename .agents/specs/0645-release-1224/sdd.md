# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- develop 에서 `npm run release:version` → `npm install --package-lock-only`
- 업데이트 내역은 방문자가 화면에서 확인할 수 있는 변경만

## 파일 계획
- .changeset/ 변경 기록 3건 (소비되어 삭제)
- apps/web/package.json · apps/web/CHANGELOG.md
- packages/ui/package.json · packages/ui/CHANGELOG.md
- package-lock.json (보호 파일 · harness-approved 필요)
- apps/web/src/features/updates/updates.ts · updates.test.ts (목록을 그대로 적은 기대값)
- .agents/specs/0645-release-1224/prd.md
- .agents/specs/0645-release-1224/sdd.md

## 계획 밖 변경 이유

## 위험
- 잠금 파일에 버전 숫자 말고 다른 변경이 섞이는 것 → 커밋 전 diff 로 확인

## 검증 계획
- 작업 종류: 버전 기록 · 문구 추가 · 새 테스트 없음 (업데이트 내역 기대값만 더함)
- 테스트 위치: CI gate
