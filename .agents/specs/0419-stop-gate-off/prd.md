# PRD: 무엇을 · 왜

## 문제
- Stop 훅의 stop-gate.mjs 가 세션이 답을 끝낼 때마다 폴더에 변경이 있으면 checks.sh 전체 실행
- 로컬에는 PR 대상 정보가 없어 Full 작업이면 build + 전체 e2e 까지 실행
- 12-02 남은 변경 하나 때문에 여러 세션이 답마다 전체 e2e 를 겹쳐 실행
- 완료 = CI gate · 로컬은 좁은 확인 · 테스트는 test 자리 담당이라는 지금 규칙과 충돌

## 목표
- Stop 훅에서 stop-gate.mjs 등록 제거
- korean-gate.mjs 는 유지

## 비목표
- 스크립트 파일 stop-gate.mjs 삭제 (하네스 자체 테스트가 참조할 수 있음)

## 애매한 곳
- 없음 (사용자 결정: Stop 훅 게이트 즉시 제거)

## 완료 기준
- [ ] harness-approved 라벨 뒤 PR CI gate 통과
- [ ] develop 머지
