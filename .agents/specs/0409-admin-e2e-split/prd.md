# PRD: 무엇을 · 왜

## 문제
- main 은 운영(사이트 · API), admin 브랜치는 어드민만 배포
- 그런데 main PR 전체 e2e 가 어드민 e2e 까지 돌아 어드민 실패가 운영 반영을 막음(#487)

## 목표
- main PR 전체 e2e 는 운영 사이트(apps/web)만
- 어드민 e2e 는 admin 브랜치 push 때 새 워크플로에서

## 비목표
- 로컬 · develop PR 검사 규칙 변경

## 애매한 곳
- 사용자 결정: main 은 운영, admin 은 어드민으로 지금 나눔 · 보호 파일 수정 포함
- admin push 어드민 e2e 실패는 결과만 알리고 배포를 막지 않음 (가정)
- 넓은 화면 · 휴대폰 둘 다 실행 (가정)

## 완료 기준
- [ ] CI gate PASS
- [x] `E2E_APPS` 로 web 만 · admin 만 · 둘 다 고르기 확인
- [x] 하네스 테스트가 main 대상에서 web 만 확인
