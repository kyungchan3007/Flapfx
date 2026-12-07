# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 단계마다 커밋 (squash 없음)
  1. scope-check.mjs · lib.mjs: 파일 계획을 sdd.md 에서만 읽음 (plan.md 뒤 순서 · 주석 정리)
  2. 하네스 테스트 R6(precommit-scan.test.mjs) · R7(structure-rules.test.mjs): rigs/hav/rig.template.yaml 은 있을 때만 확인 · team.md 확인은 그대로
  3. .gitignore 에 뺄 경로 추가 (request.md 템플릿 예외는 그대로)
  4. git rm -r --cached 로 추적 끊기
  5. team.md 공통 절에 팀 규칙 한 줄
- 일 나눔: builder 1 · 3 · 4 · 5 · test 2 · lead prd · sdd · PR · 리뷰 요청
- release-cut.mjs 의 DEV_ONLY_PATHS · quiet-paths.mjs 의 rigs/ 는 그대로 둠: 로컬에 파일이 남아 경로 판정은 여전히 맞음

## 파일 계획
- .agents/scripts/scope-check.mjs
- .agents/scripts/lib.mjs
- .agents/scripts/precommit-scan.test.mjs
- .agents/scripts/structure-rules.test.mjs
- .gitignore
- .agents/orchestration/team.md
- docs/marketing/** · .agents/specs/*/{handoff*,request,plan,task,compare,design-plan,figma-spec,search-evidence}.md · .agents/orchestration/handoff.md · rigs/** (추적 끊기만)
- .agents/specs/0503-develop-clean/**

## 계획 밖 변경 이유
- apps/admin/src/features/how/common/how.ts: 리뷰 꼭 고침 · 어드민 '만든 방법' 화면이 rigs/hav/rig.template.yaml 을 출처 링크로 걸어 새 체크아웃에서 404 → 출처를 git 에 남는 팀 지침(.agents/orchestration/team.md)으로
- apps/admin/src/features/how/**/how-herdr.tsx: 같은 화면의 출처 문구 '(로컬 팀 설정에서 옮김)' · 위와 같은 이유

## 위험
- 보호 파일(.agents/scripts/**) 변경 → PR 에 사람 승인 라벨 필요 · 팀은 달지 않음
- 이 커밋을 pull 하면 git 이 그 폴더의 해당 파일을 지움 (메인 폴더 rigs/ 를 지우면 팀 설정이 사라짐)
  - 머지 뒤 메인 폴더 pull 전에 .tmp/backup-0503/ 로 복사 → pull → 되돌려 놓음 · 다른 worktree 도 같음
- 테스트가 놓친 실제 파일 참조 → CI harness 단계에서 드러남 · 실패한 것만 고침

## 검증 계획
- 뺄 경로마다 git ls-files 0건
- npm run test:harness (test 가 로컬)
- PR gate · rev-review 리뷰 꼭 고침 0건
- 메인 폴더 pull 뒤 rigs/hav/rig.template.yaml · docs/marketing/ 존재 확인

## 허점
-
