# PRD: 무엇을 · 왜

## 문제
- main 푸시 gate 가 PR 에서 harness-approved 로 승인된 보호 파일 변경도 실패로 판정
- 결과: #556 머지 푸시 FAIL · 검사 통과 뒤 도는 API 배포 건너뜀
- 원인: 푸시 이벤트 검사는 PR 라벨을 알 수 없음

## 목표
- main 푸시 때 그 커밋을 머지한 PR 의 harness-approved 라벨을 승인으로 인정
- main 으로 나가는 검사가 반복 실패하지 않게 함

## 비목표
- PR 없이 main 에 바로 푸시한 커밋의 보호 파일 승인 (그대로 실패)

## 애매한 곳
- 라벨 조회 API: commits/{sha}/pulls (확인됨: 실제 머지 커밋 두 개에서 harness-approved 조회)
- 토큰 권한: job 에 contents · pull-requests read 명시 (가정)

## 완료 기준
- [ ] bash .agents/checks.sh PASS (CI · harness-approved)
- [ ] main 반영 뒤 main 푸시 gate 통과 · API 배포 실행
