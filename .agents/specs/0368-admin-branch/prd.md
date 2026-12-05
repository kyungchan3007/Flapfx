# PRD: 무엇을 · 왜

## 문제
- 어드민 Worker(flapfx-admin)와 운영 사이트가 운영 브랜치 main 을 같이 씀.
- develop · task 빌드가 어드민에 미리보기 버전을 올려 admin:token 비밀값 넣기가 실패(11-23 · 11-25).

## 목표
- 사용자 결정: 어드민 운영 브랜치를 admin 으로 나눔 · 다른 브랜치 빌드 끔.
- 팀 규칙 · 구조 문서에 어드민은 admin 브랜치로 fast-forward 를 적음.

## 비목표
- Cloudflare 대시보드 설정(사용자가 함).
- 0367(admin:token 버전 확인 보완): 필요 없어져 취소.

## 애매한 곳
- 기록 없음

## 완료 기준
- [ ] bash .agents/checks.sh PASS
- [ ] 대시보드 설정 뒤 develop 커밋에 어드민 미리보기 버전이 생기지 않음(사용자 확인)
