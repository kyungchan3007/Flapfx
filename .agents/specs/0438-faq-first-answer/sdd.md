# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `currency-faq.ts` · `detail-faq.ts` 가 결론 · 근거 줄 · 구조화 데이터용 문장을 나눠 돌려줌
- 그리는 쪽은 ul 로 그리기만

## 파일 계획
- apps/web/src/features/currencies/detail/currency-faq.ts
- apps/web/src/features/currencies/detail/detail-faq.ts
- apps/web/src/features/currencies/detail/currency-detail.tsx (또는 자주 묻는 질문 그리는 부품)
- apps/web/src/shared/seo/** (필요할 때만)
- .changeset/*.md
- apps/web/src/features/currencies/detail/currency-faq.test.ts
- apps/web/src/shared/seo/faq-ld.test.ts
- apps/web/e2e/currency-fixes.spec.ts
- .agents/specs/0438-faq-first-answer/**
- .agents/orchestration/TASKS.md

## 위험
- 공용 FAQ 부품을 고치면 나라 페이지 질문 표시가 바뀔 가능성

## 검증 계획
- 단위(결론 셋 · 같은 값 · 값 없음) · currency-fixes e2e
- axe 새 위반 0 · 나라 페이지 질문 그대로 · CI gate

## 계획과 달라진 점
- `packages/ui/src/components/data/faq-list.tsx` 에 answer 옵션 추가(계획 밖 · lead 승인) · 기본 동작 그대로
- 단위가 1이 아닌 통화(엔 등)는 근거 줄에 단위 붙임(builder 가정 · lead 받음)
- 390 근거 줄 간격이 시안보다 조금 좁음(사용자 확인 항목)
- 허점: spec:new 번호가 머지 안 된 0437 과 겹쳐 손으로 고침
