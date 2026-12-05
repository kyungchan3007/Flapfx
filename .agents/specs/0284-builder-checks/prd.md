# PRD: 무엇을 · 왜

## 문제
- builder 가 타입 검사 없이 넘겨 타입이 깨진 코드가 test 로 가면 왕복이 늘어남
- 전날 전달 오류로 builder 가 테스트까지 돌려 같은 확인을 두 번 하는 상황

## 목표
- builder: 푸시 전 타입 검사(`npm run typecheck`) · 이번에 바꾼 파일만 lint
- 테스트 파일 lint · 전체 빌드 · 단위 · e2e · 하네스 · gate · 미리보기 · 테스트 작성은 test
- lead 가 builder 지시에 확인 일을 넣지 않는다는 규칙 추가
- 사용자 결정: 타입 검사와 lint 는 builder · 범위는 바꾼 파일 · 테스트 파일 lint 는 test

## 비목표
- 코드 · 화면 변경
- builder 가 테스트 파일 lint 결과를 test 에게 넘기는 흐름

## 애매한 곳
- team.md · verdict.md 는 보호 파일 아님 확인
- 규칙 적용은 이미 시작됨: 이 PR 은 문서 반영

## 완료 기준
- `bash .agents/checks.sh` PASS
- team.md 에 builder 의 타입 검사 · 바꾼 파일 lint · 나머지는 test 가 적힘
