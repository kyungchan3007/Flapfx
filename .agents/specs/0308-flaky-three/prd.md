# PRD: 무엇을 · 왜

## 문제
- 반영 PR #358 에서 e2e 3개가 흔들림: admin.spec "메뉴로 다른 화면에 감" · currency-chart:163 기간 버튼 · currency-chips:248 저장된 칩 첫 그림

## 목표
- 세 테스트의 흔들림 원인 제거 또는 원인 확인용 정보 남기기
- 사용자 결정: 이번에는 세 테스트만 확인 · 전체 실행 없음

## 비목표
- 확인 조건 완화
- 화면 코드 변경

## 애매한 곳
- currency-chips:248 은 로컬 재현 실패 · 코드에서 원인 경로 못 찾음

## 완료 기준
- 세 spec 반복 실행 통과
- `bash .agents/checks.sh` PASS
