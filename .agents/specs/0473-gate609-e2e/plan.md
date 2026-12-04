# 계획

## 무엇을 · 왜
- main 반영 PR #609 전체 e2e 실패 29개 고침
- develop 은 e2e 를 건너뛰어(0295) #592 · #605 뒤 옛 테스트가 main PR 에서 처음 드러남
- 1 · 2 · 3 묶음: 바뀐 동작이 맞음 → 같은 요구를 새 방식으로 확인하게 테스트 맞춤 (test)
- 4 묶음: 화면 문제인지 테스트 한도 문제인지 측정 뒤 판단 (test 측정 → 화면이면 builder)

## 애매한 곳
- 4 묶음 판단 기준: 화면이 실제로 커졌거나 겹치면 화면을 고침 · 한도가 옛 기준이면 근거를 적고 한도 조정 (확인됨: 작업서 원칙)
- 운영 화면 동작 · 문구는 새로 바꾸지 않음 (확인됨: 작업서 원칙)
- flaky 3건(intro:537 · home-bars:181 · home:97)은 고칠 대상 아님 (확인됨: 작업서)

## 파일 계획
- apps/web/e2e/calc-gap.spec.ts
- apps/web/e2e/calc-design.spec.ts
- apps/web/e2e/currency-redesign.spec.ts
- apps/web/e2e/prices-redesign.spec.ts
- apps/web/e2e/currency-table.spec.ts
- apps/web/e2e/rate-decimals.spec.ts
- apps/web/e2e/currency-chart.spec.ts
- apps/web/src/features/** (4 묶음이 화면 문제로 판단될 때만 · 그 경우 아래에 이유)

## 계획 밖 변경 이유
- .agents/orchestration/TASKS.md — 작업 보드 갱신(lead)
- .changeset/converter-empty-label.md — 환산기 낭독 이름 복구가 운영 화면 변경이라 patch 기록
- apps/web/src/features/currencies/converter/converter.tsx — 빈칸 입력에서 글자판 낭독 이름이 '—' 대신 '원' 한 글자가 됨(0463 뒤 결과 없음을 안 봄). result 없음이면 '—' 로 옛 의도 복구 · 화면 글 · 레이아웃 그대로

## 파일 10개 넘는 이유
- e2e 7개 · 화면 1개 · changeset 1개 · 작업 기록 3개(request · plan · TASKS). 코드 변경은 한 줄 · 나머지는 옛 테스트를 새 동작에 맞춘 것이라 Quick 유지

## 4 묶음 판단 (12-04 · test 측정)
- 직구 카드 높이 2건: 한도가 옛 값. 0464 가 높이 변화를 막으려 폭 구간 최소 높이를 일부러 올림(A안) → calc-gap 표는 지금 CSS 값 · calc-design 빈칸 한도 72→84. 빈칸이 눈에 보이는 점은 범위 밖
- 그래프 겹침: 글끼리 겹침 아님. 오늘 값이 1년 최저라 최저 점과 끝 말풍선 화살표가 2px 닿음(자료 의존) → 겹침 검사를 꼬리표 글 상자 · 말풍선 상자끼리로
- 새로 본 화면 문제: 환산기 빈칸 낭독 이름 '원' → builder 가 '—' 로 복구(안 ①)

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 CI gate)
- [x] 고친 spec 로컬 통과 (test 포트 4499)
- [x] 4 묶음 판단 근거 기록 (화면 · 한도 중 무엇이고 왜)
- [ ] #609 gate 에서 29건 통과는 claude-desktop 이 같은 파일 옮긴 뒤 확인

## 허점
- develop gate 가 e2e 를 건너뛰어 동작 · 이름 바꾼 PR 의 옛 e2e 가 main PR 에서야 실패함
