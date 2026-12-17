# PRD: 무엇을 · 왜

## 문제 · 목표
- 루트 npm audit 경고 두 건 (#860 · #538 12-16 · 12-17 회차)
  - semver 7.8.5: 보통 (GHSA-rfgr-cjwv-66j6 · Dependabot #7) · typescript-eslint · is-bun-module · sharp 아래
  - vite 8.3.5: 치명 (GHSA-p4f5-76q4-ffq7) · 루트 vitest 아래
- 목표: semver 7.8.6 이상 · vite 8.3.7 이상 · 루트 npm audit 0
- 둘 다 개발 도구 의존성 · 운영 반영 없음

## 애매한 곳
- 방법: 루트 `npm audit fix` 한 번 (확인됨: 작업서 · claude-desktop dry-run)
- package-lock.json 은 보호 파일 · 머지 전 harness-approved 라벨은 사용자만 (확인됨: protected.txt)
- storybook/ 의 vite 는 이미 8.4.1 · 대상 아님 (확인됨: 작업서)

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 CI gate)
- [ ] 바뀐 파일은 package-lock.json 하나 (+ 작업서)
- [ ] 루트 npm audit 0
- [ ] develop 머지 · #860 반영 상태 갱신
