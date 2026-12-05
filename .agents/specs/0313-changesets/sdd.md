# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- @changesets/cli 설치 · 설정 파일은 손으로 작성
- CHANGELOG 제목을 한국어로 바꾸는 scripts/changelog-ko.mjs
- release-web.yml 워크플로가 main 반영 때 태그 · 릴리스 생성 · 글은 scripts/release-notes.mjs 로 CHANGELOG 에서 추출
- 게이트에 changeset-check.mjs 경고 추가(막지 않음)

## 파일 계획
- 보호 파일: package-lock.json · .github/workflows/release-web.yml · .agents/checks.sh · .agents/scripts/**
- .agents/specs/0313-changesets/**
- .agents/orchestration/TASKS.md
- .agents/orchestration/team.md
- .changeset/**
- package.json
- package-lock.json
- apps/web/package.json
- apps/web/CHANGELOG.md
- scripts/changelog-ko.mjs
- scripts/release-notes.mjs
- .github/workflows/release-web.yml
- .agents/scripts/changeset-check.mjs
- .agents/scripts/harness.test.mjs
- .agents/checks.sh
- README.md

## 위험
- Changesets 3판 대화형 `init` 이 비대화형 셸에서 멈춤: 설정 파일을 손으로 씀
- `changeset version` 기본 제목이 영어("Minor Changes"): changelog-ko.mjs 로 교체
- 보호 파일 다수 변경: 사람 승인 필요

## 검증 계획
- 로컬에서 시험용 변경 기록으로 버전 상승 범위 확인 뒤 되돌림
- CI 에서 `bash .agents/checks.sh` PASS
- main 반영 뒤 릴리스 생성 확인

## 계획과 달라진 점
- Quick 기준(파일 10개) 초과: 설정 · 명령 · 워크플로 · 게이트 · 문서가 한 묶음이라 나누지 않음 · 화면 코드는 바꾸지 않아 Quick 유지
