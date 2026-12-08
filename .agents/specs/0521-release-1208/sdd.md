# SDD: 어떻게 (작업 0521)

> 요구사항: [prd.md](prd.md)

## 접근
1. `git merge -s ours origin/main` · 메시지 "작업 0521: main 을 develop 에 합침 (기록 정리 · 내용은 develop 그대로)"
   - 충돌 260곳은 전부 develop 판이 맞음: main 쪽 커밋은 develop PR 을 골라 올린 것 · develop 전용 파일 지우기 · 옛 판
   - 확인: main 과 다른 파일 107개 중 main 판이 develop 기록에 없던 것은 scope-check.mjs 하나 (plan.md 지원 · develop 이 #630 에서 뺌)
2. `.changeset/flights-mobile-list.md` · `.changeset/currency-chart-mobile.md` (web patch · 사용자가 읽는 한 줄)
3. `npm run release:version` → "작업 0521: 운영 v<버전>" 커밋 (CHANGELOG · package.json 버전 · .changeset 비움)
4. develop PR → gate → merge 커밋으로 머지 (`gh pr merge --merge`)
5. 머지 뒤 `npm run release:cut` → release/20261208 → main PR "운영 반영 2026-12-08 (1): …"
   - 작업서의 이름 release/2026-12-08-1 은 쓰지 않음: 네 자리 숫자 묶음(2026)이 작업 번호로 읽힘 (release-cut.mjs 규칙)

## 대안 · 트레이드오프
- 보통 merge 로 충돌 260곳을 손으로 풂: 결과가 develop 판과 같은데 실수할 곳만 늘어남
- 합치지 않고 release:cut: release 브랜치와 main 의 공통 조상이 오래돼 main PR 충돌 · team.md 순서 위반

## 파일 계획
- .changeset/flights-mobile-list.md (새)
- .changeset/currency-chart-mobile.md (새)
- .changeset/*.md (release:version 이 지움)
- apps/web/package.json · apps/web/CHANGELOG.md
- apps/api/package.json · apps/api/CHANGELOG.md
- packages/shared/package.json · packages/shared/CHANGELOG.md
- packages/ui/package.json · packages/ui/CHANGELOG.md
- package-lock.json (버전 숫자만 · 보호 · 사용자 승인)
- .agents/specs/0521-release-1208/**

## 계획 밖 변경 이유
- 없음

## 계획과 달라진 점
- package-lock.json: release:version 이 잠금 파일을 고치지 않아 `npm install --package-lock-only` 로 맞춤 (리뷰 꼭 고침) · 버전 숫자 5줄만 · 지난 반영(1.9.0)부터 이미 어긋나 있던 web · api · shared · ui · edge 를 함께 맞춤

## 위험
- 합침 커밋을 rebase 머지하면 기록 정리가 사라짐 → merge 로 머지
- release:version 이 잠금 파일을 바꾸면 보호 파일 → 사용자 승인 필요
- 합침 뒤 develop 의 전체 검사가 다시 돎 (내용 같음 · 결과 같아야 함)

## 검증 계획
- `git diff HEAD^1 HEAD` 비어 있음 (합침 커밋)
- `git merge-base --is-ancestor origin/main HEAD`
- PR gate
