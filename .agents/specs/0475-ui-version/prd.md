# PRD: 무엇을 · 왜

## 문제
- 공통 UI(@hav/ui) 부품을 바꿔도 변경 기록이 @hav/web 에만 남음
- changeset-check 가 @hav/ui 줄을 빼라고 경고

## 목표
- @hav/ui 를 Changesets 대상으로 · 시작 1.0.0 · packages/ui/CHANGELOG.md
- 부품 변경 PR 은 @hav/ui 등급 · 운영 화면이 바뀌면 @hav/web 줄도 함께
- changeset-check: packages/ui/src 가 바뀌었는데 @hav/ui 줄이 없으면 경고(막지 않음)
- 사용자 결정: patch · minor · major 기준표와 버튼 예를 .changeset/README.md 에 표로

## 비목표
- 태그 · 릴리스 워크플로
- 부품 · 화면 코드 변경

## 애매한 곳
- 시작 버전은 package.json 1.0.0 · 이번 PR 엔 @hav/ui 변경 기록 없음 (가정 · 0474 와 같은 방식)
- CHANGELOG 시작 칸을 미리 둠 (가정)
- ui 변경 때 운영 화면 경고도 그대로 둠 (작업서 확인)

## 완료 기준
- [ ] bash .agents/checks.sh PASS (보호 파일은 사람 라벨)
- [x] changeset-check 경고 · 조용 · 허용 동작 (단위)
- [x] release:version 이 @hav/ui 버전 · CHANGELOG 를 씀 (임시 기록 · 결과 되돌림)
- [x] 기준표가 .changeset/README.md 에 있음
