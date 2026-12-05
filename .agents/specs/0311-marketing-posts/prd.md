# PRD: 무엇을 · 왜

## 문제
- 사용자가 직접 올린 인스타 게시물 2개(11-22 · 11-23)가 어드민 알리기 탭 자료에 없음

## 목표
- docs/marketing/2026-11-22 · 2026-11-23 에 게시물 그림 · 문구 추가
- geo 브랜치(geo/existing-posts) 자료를 develop PR 로 받아 들임

## 비목표
- 화면 · 코드 변경
- 새 게시물 제작 · 게시

## 애매한 곳
- 작업 번호는 geo 가 정하지 않아 lead 가 부여
- 그림은 R2 에 이미 올라가 있어 저장소 쪽 자료만 다룸

## 완료 기준
- `bash .agents/checks.sh` PASS
- develop 머지 뒤 어드민 반영(main fast-forward)
