# PRD: 무엇을 · 왜

## 문제
- 팀 지침의 main 반영이 develop → main fast-forward 라 develop 의 모든 변경이 운영으로 나감
- main 에는 사람이 확인한 운영 변경만 들어가야 함
- 정책이 메모리에만 있으면 팀이 모름

## 목표
- 팀 지침에 골라 올리기 절차 명시
  - origin/main 에서 release/YYYY-MM-DD[-n] 브랜치 → 고른 커밋 cherry-pick → main 대상 PR(전체 e2e) → 사용자 확인 뒤 머지 → 반영용 브랜치 삭제
  - 고르는 대상: 운영 코드 · API · 의존성 · main 에서 도는 예약 워크플로 · 운영 버전 커밋
  - develop 에만 두는 것: 훅 · 게이트 · 작업 기록 · 작업표 · 알리기 · 측정 자료 문서
- main 반영은 사용자 지시 때만 · lead 는 main 직접 머지 금지
- 어드민은 따로: gate 통과 뒤 바로 반영 · fast-forward 허용
- 운영 버전 안내 · verdict.md 의 하루 마무리 표현을 새 절차에 맞춤

## 비목표
- 이미 나간 기록 정리 (기록이 남는 것은 무관)
- 게이트 판정 스크립트 수정

## 애매한 곳
- 없음 (사용자 결정 12-02)

## 완료 기준
- [ ] PR CI gate 통과 · develop 머지
- [ ] lead 에게 바뀐 지침 알림
