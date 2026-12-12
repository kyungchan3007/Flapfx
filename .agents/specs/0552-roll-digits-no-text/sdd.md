# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 띠 한 줄을 빈 span + data-d 속성으로 두고 CSS ::before content: attr(data-d) 로 숫자를 그림
  - 생성 콘텐츠는 DOM 텍스트가 아님 · 기존 줄 높이 · 정렬 class 그대로
- 일반형 · 글자판형(board) 둘 다 같은 방식
- 최종 값 roll-sr 은 손대지 않음

## 파일 계획
- packages/ui/src/components/motion/rolling-number.tsx (구현 · builder)
- apps/web/e2e/calc-roll.spec.ts (띠 칸 숫자를 textContent 대신 data-d 로 읽게 · test)
- 새 테스트: 서버 HTML 에 0~9 연속 숫자 없음 · roll-sr 남음 (test 가 위치 정함)
- .changeset/*.md (@hav/ui 등급 · 사용자 확인)
- .agents/specs/0552-roll-digits-no-text/**

## 위험
- 생성 콘텐츠의 글꼴 · tabular-nums 가 달라지면 폭이 바뀜 → 부모 글꼴 상속 확인
- e2e 가 띠 글자를 읽던 부분이 깨짐 → test 가 먼저 data-d 로 바꿈

## 검증 계획
- 단위 · e2e(calc-roll) · 서버 HTML 문자열 검사 · 굴림 전후 칸 높이 같음
- 접근성: 화면 읽기 최종 값 한 번 · 움직임 줄이기 동작 그대로

## 계획과 달라진 점
- 스토리 calc-roll · converter 가 띠 숫자를 글자로 읽어 data-d 로 바꿈
- 큰 값 스토리 두 개가 CI 15초 시간 초과 · 테스트 입력 방식만 고침 (단언 그대로)
- 허점: 띠 줄마다 ::before 로 스토리 실행이 약 1.4배 느려짐
