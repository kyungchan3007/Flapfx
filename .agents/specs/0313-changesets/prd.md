# PRD: 무엇을 · 왜

## 문제
- 운영 사이트 버전 관리 수단이 없음
- 매일 도는 어드민 빌드 · 자료 반영마다 버전이 오르면 관리 의미가 없음: 관리 대상은 운영 페이지 기능 · 디자인 변경

## 목표
- 운영 사이트(`@hav/web`)는 변경 기록 파일이 있을 때만 버전 상승(Changesets)
- main 반영 때 GitHub 릴리스(`web-v<버전>` 태그 · 글은 CHANGELOG 의 그 버전 칸)
- 처음 버전은 운영 1.0.0
- 사용자 결정: Changesets + GitHub 릴리스 함께 사용

## 비목표
- 어드민 · 자료(geo · 알리기) · 평일 다시 빌드로 버전 상승
- 화면 코드 변경

## 애매한 곳
- 태그 이름: `web-v1.0.0` 꼴 · 어드민도 매기면 `admin-v…` (가정)
- 버전 올리는 때: 하루 마무리 PR 전 develop 에서 `npm run release:version` · 자동 Version Packages PR 은 develop → main 흐름과 겹쳐 쓰지 않음 (가정)
- 게이트: 운영 화면 코드가 바뀌었는데 변경 기록이 없으면 경고만 · 화면이 안 바뀌는 리팩터링도 있어서 (가정)

## 완료 기준
- `bash .agents/checks.sh` PASS
- 시험용 변경 기록으로 `changeset version` 실행 시 운영만 오르고 어드민 · 패키지는 그대로(로컬 확인 · 되돌림)
- main 반영 뒤 `web-v1.0.0` 릴리스 생성
