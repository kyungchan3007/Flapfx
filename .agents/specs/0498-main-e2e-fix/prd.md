# PRD: 무엇을 · 왜

## 배경
- 작업 PR 은 바꾼 화면의 e2e 만 돌리고, 전체 e2e 는 main 반영 PR 에서만 돈다
- 운영 반영 2026-12-07 (1) PR #669 의 전체 e2e 에서 89개 실패 (통과 2031 · flaky 3)
- 0481 · 0494 · 0495 · 0496 이 바꾼 문구 · 배치를 옛 spec 이 아직 기대하는 것으로 보임

## 문제 · 목표
- develop 에서 전체 e2e 실패를 없애 main 반영 PR #669 를 통과시킨다
- 실패마다 원인을 둘로 나눈다
  - 바뀐 화면이 맞는데 옛 기대값인 경우 → spec 을 지금 화면에 맞춤
  - 화면이 실제로 깨진 경우 → 화면을 고침 (builder)
- 실패 spec 묶음 (CI run 47679960767)
  - calc-title · input-max (직구 계산 큰 제목)
  - prices-route · prices-route-mobile (물가 노선)
  - country-sidebar · features (나라 · 예산)
  - focus-ring · focus-reveal · a11y-name-match (접근성)
  - pages · no-photos (/about 기준 카드 수)
  - flights-legend · home-design · resp-audit · error-screens · back-to-top

## 애매한 곳
- 기대값을 바꿀지 화면을 고칠지 애매하면 화면 쪽 시안 · 결정(0496 prd · trace)을 따름 (가정)
- 도메인 규칙 문장(SIG-04 · IMP-04)은 spec 에서 지우지 않음

## 완료 기준
- [ ] bash .agents/checks.sh PASS
- [ ] 위 spec 묶음이 CI 에서 모두 통과 (전체 e2e 는 PR #669 에서 확인)
- [ ] 접근성 검사(초점 고리 · 접근 이름) 기대값은 낮추지 않음
