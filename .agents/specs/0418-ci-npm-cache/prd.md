# PRD: 무엇을 · 왜

## 문제
- CI 가 실행마다 새 환경에서 `npm ci` 로 의존성을 처음부터 내려받음
- 캐시 설정 없음

## 목표
- npm 내려받기 캐시를 GitHub Actions 캐시로 보관해 반복 실행 시간 단축
- `package-lock.json` 이 바뀌면 캐시 키도 새로 바뀜

## 비목표
- node_modules 통째 캐시
- 새 테스트 추가

## 애매한 곳
- 설정 방식은 `actions/setup-node` 공식 npm 캐시 옵션 따름
- 보호 파일(workflow) 수정: 사용자 결정: 보호 파일이면 사용자에게 harness-approved 라벨 요청

## 완료 기준
- [ ] 사용자가 harness-approved 라벨을 단 뒤 PR CI gate 성공
- [ ] 체크 결과를 사용자에게 보고
