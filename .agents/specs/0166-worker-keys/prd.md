# PRD: 무엇을 · 왜

## 문제
- 사용자가 GitHub Secrets 에 `KCS_KEY` · `KOSIS_KEY` · `ECOS_KEY` 를 넣었지만 수집은 Worker 크론에서 실행됨
- deploy-api.yml 은 PAGES_DEPLOY_HOOK 만 Worker secret 으로 넘김

## 목표
- 사용자 결정: Worker 에 키 넣는 일을 에이전트에 맡김
- API 배포 때 세 키를 Worker secret 으로 넣는 단계 추가 (값이 있을 때만)
- 이 PR 만 머지해도 배포 · 키 단계가 실행되게

## 비목표
- 키 값 기록 (코드 · 로그 · 문서 어디에도 쓰지 않음)
- harness-approved 라벨 부착

## 애매한 곳
- 키가 이미 있어도 덮어씀 (지시로 확인: 방금 발급한 값)
- 워크플로 파일이 바뀐 머지도 API 배포 (가정: 배포 방식이 바뀐 만큼 배포로 확인 · 예약 직전 대기 단계는 그대로)
- 처음엔 0163 PR(#178)에 넣었다가 별도 작업 · PR 로 분리 (지시)

## 완료 기준
- 세 키가 값이 있을 때만 Worker secret 으로 들어가고 값은 로그에 없음
- 이 PR 만 머지해도 배포 · 키 단계 실행
- bash .agents/checks.sh: 보호 파일 검사 외 PASS (사람 승인 대기)
