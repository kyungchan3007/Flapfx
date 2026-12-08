# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `.agents/scripts/precommit-scan.mjs` 에 순수 함수 `lockfileOnly(stagedPaths)` 를 더함
  - 스테이징 목록에서 이름이 package-lock.json 인 경로마다 같은 폴더의 package.json 이 목록에 있는지 봄 · 없으면 걸림 목록에
- 본 실행부: 걸리면 경로와 되돌리는 방법 두 줄(`git restore --staged <경로>` · `git checkout -- <경로>`)과 우회(`ALLOW_LOCKFILE=1 git commit …`)를 찍고 종료 코드 1
- 스테이징 목록은 지금 스크립트가 이미 읽는 방식을 그대로 씀

## 파일 계획
- .agents/scripts/precommit-scan.mjs (보호)
- .agents/scripts/precommit-scan.test.mjs (보호)
- .agents/specs/0515-lockfile-only-block/**

## 계획 밖 변경 이유

## 위험
- 보호 파일 → PR 에 사람 승인(harness-approved)
- Dependabot · 의존성 갱신 커밋은 package.json 과 함께 바뀌므로 통과 · 잠금 파일만 갱신(npm audit fix 등)은 우회 필요 → 안내 문구에 적음
- CI 에서는 커밋 전 훅이 돌지 않음 → 동작 변화 없음

## 검증 계획
- builder: lockfileOnly · 실행부 · 바꾼 파일 lint · 푸시
- test: precommit-scan.test.mjs 에 경우 넷(잠금만 → 걸림 · package.json 함께 → 통과 · storybook 잠금만 → 걸림 · 다른 폴더 package.json 만 함께 → 걸림) · 로컬은 그 테스트 파일만
- CI: PR gate

## 허점
-
