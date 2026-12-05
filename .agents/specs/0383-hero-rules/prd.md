# PRD: 무엇을 · 왜

## 문제
- main 반영 PR #455 전체 e2e 실패 11개 중 10개가 새 기본 hero(0380)의 사이트 공통 규칙 위반
- 초점 고리 없음 · 큰 제목 자간 -0.035em · 출처 줄 11px

## 목표
- hero.css 를 공통 규칙(초점 고리 · 자간 -0.03em · 글자 12px 이상)에 맞춤
- hero 와 무관한 calc-design 휴대폰 실패도 원인 확인 뒤 고침
- develop 머지 뒤 main 반영까지(사용자 결정 · 릴리스 없음)

## 비목표
- 릴리스(changeset · 버전 커밋 · GitHub 릴리스)

## 애매한 곳
- 기록 없음

## 완료 기준
- [ ] bash .agents/checks.sh PASS
- [ ] develop 머지 뒤 #455 전체 e2e 통과 · main 머지
