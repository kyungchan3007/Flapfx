# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- builder 가 자기 worktree 에서 루트 `npm audit fix` (--force 금지)
- package.json 버전 범위 · overrides 는 건드리지 않음
- package-lock.json 말고 다른 파일이 바뀌면 멈추고 lead 에 보고
- 끝나면 `npm audit` 0 · typecheck 확인 뒤 푸시

## 파일 계획
- package-lock.json
- .agents/specs/0604-audit-semver-vite/**

## 계획 밖 변경 이유

## 위험
- 보호 파일 변경: gate 가 harness-approved 라벨 전까지 막음 · 라벨은 사용자
- semver · vite 의 작은 버전 올림 · 다른 의존성이 함께 올라가면 단위 · build 결과가 바뀔 수 있음 · CI 단위 · lint 로 확인

## 검증 계획
- 작업 종류: 의존성만 바뀜 · 새 테스트 없음 (team.md: 숫자 · 동작 변화 없음)
- 테스트 위치: 없음 · 기존 단위 · lint · typecheck · CI gate 로 확인 (test)
- 스토리북 · e2e 새로 없음 · 로컬 e2e 없음

## 허점
-
