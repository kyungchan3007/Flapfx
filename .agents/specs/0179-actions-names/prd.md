# PRD: 무엇을 · 왜

## 문제
- GitHub Actions 화면에 워크플로 10개가 영어 약어 이름으로 섞여 보임
- 작업실 "자동 검사 (main)" 카드를 누르면 검사와 무관한 자동 작업 기록까지 보임

## 목표
- 카드 링크를 main 의 checks 기록만 보이게 변경
- 워크플로 이름을 "분류 · 하는 일" 한국어로 변경
- README 에 자동으로 도는 일 목록 추가

## 비목표
- job 이름(gate 등 필수 검사) 변경
- 워크플로 동작 변경

## 애매한 곳
- `.github/workflows/**` 는 보호 파일: 사용자 결정으로 세 가지 모두 승인

## 완료 기준
- 모든 워크플로 이름에 한글 · workflow_run 이 가리키는 이름이 실제로 있음 · 카드 링크 · README 블록을 검사하는 테스트
- bash .agents/checks.sh PASS
- 머지 뒤 deploy-api · sync-tasks 가 새 이름으로 이어서 도는지 확인
