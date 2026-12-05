# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- packages/ui/package.json 1.0.0
- web · admin 의 "@hav/ui" 선언을 "*" 로: 어드민은 Changesets ignore 라 선언이 자동으로 안 고쳐짐
- scripts/changelog-ko.mjs 가 packages/ui/CHANGELOG.md 도 한국어 제목으로
- .changeset/config.json 은 바꿀 것 없음

## 파일 계획
- packages/ui/package.json
- packages/ui/CHANGELOG.md
- .changeset/README.md
- .changeset/config.json
- .agents/scripts/changeset-check.mjs
- .agents/scripts/changeset-check.test.mjs
- apps/web/package.json
- apps/admin/package.json
- package-lock.json
- scripts/changelog-ko.mjs
- .agents/scripts/changelog-ko.test.mjs
- .agents/scripts/harness.test.mjs
- .agents/orchestration/TASKS.md

## 위험
- "^0.0.0" 선언이 1.0.0 과 어긋나 npm 이 저장소에서 찾으려 함
- ui 만 올라가면 web 버전은 자동으로 안 오름: 화면이 바뀌면 @hav/web 줄을 직접 적어야 함
- 보호 파일(lock · .agents/scripts) 변경으로 사람 라벨 필요

## 검증 계획
- changeset-check 단위 테스트
- 임시 ui major 기록으로 release:version 시험: ui 2.0.0 · 한국어 제목 · 선언과 lock 그대로 확인 뒤 되돌림

## 계획과 달라진 점
- 보호 파일 세 개(changelog-ko.test · harness.test · package-lock)가 파일 계획 줄 설명 때문에 검사에서 계획 밖으로 잡힘 · 내용은 계획 그대로
- harness.test.mjs: ui 변경 때 경고가 두 개(운영 화면 + @hav/ui)가 되는 동작에 맞춘 기대값
