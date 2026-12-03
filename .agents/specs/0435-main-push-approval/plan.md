# 계획

## 무엇을 · 왜
- 0434 뒤 main 푸시 gate 는 이번 푸시 파일만 봄 · 그래도 PR 에서 harness-approved 로 승인받은 보호 파일이 main 에 들어가면 푸시 검사가 승인을 몰라 실패 (#556 머지 푸시: 보호 파일 2개 → FAIL · API 배포 건너뜀)
- 고침: main 푸시 때 그 커밋을 머지한 PR 의 라벨을 조회해 harness-approved 가 있으면 ALLOW_PROTECTED=1
- PR 없이 main 에 바로 푸시한 커밋은 승인 없음(그대로 실패)

## 애매한 곳
- 라벨 조회 API: commits/{sha}/pulls (확인됨: 472494327 → harness-approved · 9e028a73 → #553 harness-approved)
- 토큰 권한: job 에 contents · pull-requests read 명시 (가정)

## 파일 계획
- .github/workflows/checks.yml
- .agents/specs/0435-main-push-approval/**

## 계획 밖 변경 이유

## 완료 기준
- [ ] bash .agents/checks.sh PASS (CI · harness-approved)
- [ ] main 반영 뒤 main 푸시 gate 통과 · API 배포 돎

## 허점
- 0434 에서 "비교 기준"만 보고 "승인 전달"을 놓침 · main 푸시 검사는 PR 라벨을 볼 수 없다는 점
