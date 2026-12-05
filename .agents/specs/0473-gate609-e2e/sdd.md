# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 틀린 입력은 "abc" 대신 숫자 칸 범위 밖 값 · 빈칸으로 확인
- 낭독 이름은 aria-label 대신 글 내용으로 확인
- 굴림 숫자는 바뀐 구조에 맞춰 큰 숫자 찾기
- 높이 · 겹침은 test 측정 뒤 판단

## 파일 계획
- apps/web/e2e/calc-gap.spec.ts
- apps/web/e2e/calc-design.spec.ts
- apps/web/e2e/currency-redesign.spec.ts
- apps/web/e2e/prices-redesign.spec.ts
- apps/web/e2e/currency-table.spec.ts
- apps/web/e2e/rate-decimals.spec.ts
- apps/web/e2e/currency-chart.spec.ts
- apps/web/src/features/** (화면 문제로 판단될 때만)

## 위험
- 기대값만 바꿔 통과시키면 요구 확인이 사라짐
- 그래프 겹침은 자료(오늘 값이 1년 최저)에 따라 달라짐

## 검증 계획
- 고친 spec 만 로컬 실행
- 전체 e2e 는 #609 gate

## 계획과 달라진 점
- 직구 카드 높이 2건: 0464 가 높이 변화를 막으려 최소 높이를 일부러 올린 결과 · 한도를 지금 CSS 값으로
- 그래프 겹침: 최저 점과 말풍선 화살표가 닿은 것 · 겹침 검사를 꼬리표 글 상자 · 말풍선 상자끼리로
- 환산기 빈칸 낭독 이름이 '—' 대신 '원' 이 된 화면 문제 발견 · converter.tsx 에서 결과 없음이면 '—' 로 복구
- 그에 따른 .changeset/converter-empty-label.md (patch) · .agents/orchestration/TASKS.md 추가
- 허점: develop gate 가 e2e 를 건너뛰어 옛 e2e 가 main PR 에서야 실패
