# 계획

## 무엇을 · 왜
- 통화 상세 자주 묻는 질문 첫 답("{통화} 지금 싼 편인가요?")이 긴 한 문장 + 줄바꿈 + 내부 용어("신호 기준 · 하위 10%")라 핵심이 안 읽힘
- 화면: 결론 한 줄(굵게 · 신호 낮음/보통/높음 → "네, 싼 편입니다." / "보통입니다." / "비싼 편입니다." · 신호 없으면 없음) + 근거 짧은 줄 셋(오늘 값 · 1년 평균 대비 · 1년 최저와 차이 · 같으면 "1년 최저와 같음") · 값 없으면 그 줄 뺌
- 구조화 데이터(FAQPage): 짧은 문장 둘("네, 싼 편입니다. 오늘 1,326.1원으로 1년 평균보다 8% 낮습니다.") · 숫자 · 기준일 그대로
- 모든 통화 상세 같은 규칙 · 시안 `.tmp/legend-faq-mock/board.png` ② · `faq-1440|390-now|fix.png`

## 애매한 곳
- 결론 셋과 신호 단계 대응: 지금 신호 단계(낮음 · 보통 · 높음)를 그대로 씀 (가정)
- 첫 답만 줄 나눔 · 다른 질문 답은 그대로 (확인됨: 작업서 범위)

## 파일 계획
- apps/web/src/features/currencies/detail/currency-faq.ts · detail-faq.ts (답 구조: 결론 · 근거 줄 · 구조화 데이터용 문장)
- apps/web/src/features/currencies/detail/currency-detail.tsx 또는 자주 묻는 질문 그리는 부품 (ul 로 그리기 · 그리기만)
- apps/web/src/shared/seo/** (FAQPage 에 짧은 문장을 넘기는 자리만 · 필요할 때)
- .changeset/*.md
- 테스트(test): currency-faq.test.ts · shared/seo/faq-ld.test.ts · apps/web/e2e/currency-fixes.spec.ts
- .agents/specs/0438-faq-first-answer/** · .agents/orchestration/TASKS.md

## 계획 밖 변경 이유
- packages/ui/src/components/data/faq-list.tsx: 자주 묻는 질문을 그리는 공용 부품 · 첫 답을 결론 + 근거 목록(ul)으로 그리는 answer 옵션만 더함 · 나라 페이지 등 기본 동작 그대로 (builder 알림 · lead 승인 12-03)

## 계획과 달라진 점
- 단위가 1이 아닌 통화(엔 등)는 근거 줄에 단위를 붙임 "오늘 100엔 846.76원" (builder 가정 · lead 받음)
- detail-faq 의 내부 용어(pinBasis "하위 10% · 낮음") 쓰지 않음

## 완료 기준
- [ ] PR 최신 커밋 CI gate PASS
- [ ] 결론 셋 · 같은 값 · 값 없음 단위 테스트 · currency-fixes 첫 답 기대 고침
- [ ] 결론 · 근거가 목록(ul)으로 읽힘 · 대비 4.5 이상
- [ ] 받지 못한 숫자를 지어내지 않음 · 내부 용어 화면에 없음

## 허점
- spec:new 가 develop 기준 번호를 매겨, 머지 안 된 작업(0437)과 번호가 겹침 → 손으로 0438 로 고침

## 확인 기록
- test f43d228c: typecheck 6/6 · 단위 web 1126 · ui 323 · build · currency-fixes 34 PASS · axe 새 위반 0(환율 띠 기존) · 나라 페이지 질문 그대로
- currency-answer-faq.spec 은 질문 이름만 봐 첫 답 변경과 무관(lead 확인)
- 390 근거 세 줄 간격이 시안보다 조금 좁음(사용자 확인 항목)
- PR 은 0437 PR 1 · PR 2 머지 뒤 차례
