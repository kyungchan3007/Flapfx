# 계획

## 무엇을 · 왜
- 공통 UI(@hav/ui) 를 Changesets 버전 관리 대상으로 · 시작 1.0.0
- 지금은 부품을 바꿔도 기록이 @hav/web 에만 남고 changeset-check 가 @hav/ui 줄을 빼라고 경고함
- 부품 변경 PR 은 "@hav/ui" 등급을 적음 · 운영 화면이 바뀌면 "@hav/web" 줄도 함께
- 사용자 버전 기준표(patch · minor · major · 버튼 예)를 .changeset/README.md 에

## 애매한 곳
- 시작 버전: packages/ui/package.json 1.0.0 으로 두고 이번 PR 엔 @hav/ui 변경 기록을 넣지 않음 (가정 · 0474 API 와 같은 방식)
- CHANGELOG: packages/ui/CHANGELOG.md 는 첫 release:version 때 생기지만 시작 칸을 미리 둠 (가정)
- 태그 · 릴리스 워크플로는 이번에 하지 않음 (확인됨: 작업서)
- packages/ui/src 가 바뀌면 운영 화면 경고(@hav/web)도 그대로 둠 · @hav/ui 줄 없음 경고를 더함 (확인됨: 작업서 3)

## 의존 선언 주의 (lead 조사)
- apps/web · apps/admin 이 "@hav/ui": "^0.0.0" 으로 선언 · ui 가 1.0.0 이 되면 범위 밖 → npm 이 작업 공간 대신 저장소에서 찾으려 함
- 어드민은 Changesets ignore 라 버전을 올릴 때 선언이 안 고쳐질 수 있음 → 두 앱 선언을 함께 맞춤(예: "*" 또는 "^1.0.0") · package-lock 도 바뀜(보호 · 사람 라벨)
- release:version 시험으로 web · admin 선언과 lock 이 깨지지 않는지 확인
- scripts/changelog-ko.mjs 가 apps/web/CHANGELOG.md 만 한국어 제목으로 바꿈 → packages/ui/CHANGELOG.md 도

## 파일 계획
- packages/ui/package.json
- packages/ui/CHANGELOG.md
- .changeset/README.md
- .changeset/config.json
- .agents/scripts/changeset-check.mjs
- .agents/scripts/changeset-check.test.mjs
- apps/web/package.json
- apps/admin/package.json
- package-lock.json (보호 · 의존 선언 맞춤)
- scripts/changelog-ko.mjs
- .agents/scripts/changelog-ko.test.mjs (보호 · checks.sh 가 .agents/scripts 테스트만 실행)
- .agents/scripts/harness.test.mjs (보호 · ui 부품 변경 때 경고가 운영 화면 + @hav/ui 두 개가 되는 계획대로의 동작에 맞춘 기대값)
- .agents/orchestration/TASKS.md

## 의존 선언 선택 (builder)
- web · admin 의 "@hav/ui" 를 "*" 로
  - ui 버전이 얼마가 되어도 작업 공간을 그대로 씀
  - 어드민은 Changesets ignore 라 선언이 자동으로 안 고쳐짐 · "^1.0.0" 이면 ui 2.0.0 때 어긋남
- 영향: ui 만 올라갈 때 web 버전은 자동으로 안 오름 → 화면이 바뀌면 "@hav/web" 줄을 직접 적음
- 임시 변경 기록(ui major)으로 release:version 시험 (결과 되돌림)
  - ui 2.0.0 · CHANGELOG 한국어 제목 · web · admin 선언과 lock 그대로
- .changeset/config.json 은 바꿀 것 없음 (ignore 는 어드민만)

## 계획 밖 변경 이유
- 파일 계획 줄에 설명을 붙여 검사가 못 알아본 보호 파일 · 모두 계획 그대로 · 사람 라벨 필요
- .agents/scripts/changelog-ko.test.mjs — 변경 기록 제목 테스트(test) · checks.sh 가 이 폴더 테스트만 돌림
- .agents/scripts/harness.test.mjs — ui 부품 변경 때 경고가 두 개(운영 화면 + @hav/ui)가 되는 계획대로의 동작에 맞춘 기대값
- package-lock.json — web · admin 의 @hav/ui 선언을 "*" 로 맞춤

## 파일 10개 넘는 이유
- 버전 관리 설정 · 검사 · 테스트 · 두 앱 선언 · lock · 작업 기록이 함께 바뀜. 부품 · 화면 코드 변경은 없고 계약 변경도 없어 Quick 유지

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 CI gate · 보호 파일은 사람 라벨)
- [x] changeset-check: packages/ui/src 바뀜 + @hav/ui 줄 없음 → 경고 · 있으면 조용 · @hav/ui 허용 (단위)
- [x] release:version 이 @hav/ui 버전 · CHANGELOG 를 씀 (임시 변경 기록으로 한 번 · 결과 되돌림)
- [x] 기준표가 .changeset/README.md 에 원문 그대로

## 허점
-
