# 계획

## 무엇을 · 왜
- CI에서 npm ci가 사용하는 npm 내려받기 캐시를 actions/setup-node로 캐시해 반복 실행 시간을 줄인다.
- package-lock.json 해시로 캐시를 나누며, node_modules 캐시 대신 npm 다운로드 캐시를 저장한다.
- 보호 대상 workflow를 수정하므로 구현 변경은 review 가능한 PR로 올리되, 사용자가 harness-approved 라벨을 달기 전에는 gate 및 머지를 진행하지 않는다.
- 새 테스트를 추가하지 않고 CI에서 기존 게이트로 확인한다.

## 애매한 곳
- GitHub 공식 setup-node 문서의 npm 캐시 설정을 따른다.

## 파일 계획
- .github/workflows/checks.yml
- .agents/specs/0418-ci-npm-cache/**

## 계획 밖 변경 이유
- 없음

## 완료 기준
- [ ] PR CI gate가 사용자가 harness-approved 라벨을 단 뒤 성공
- [ ] 체크 결과를 사용자에게 보고

## 허점
- 보호 파일이라 사용자 라벨이 필요하다.
