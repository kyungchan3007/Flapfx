# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 한 줄 답 · 질문 답 문장은 순수 함수(공용 도메인) · tsx 는 그리기만.
- 질문 2 는 매매기준율 계산 · 송금 · 현찰은 수수료로 달라진다는 안내.
- 질문 4 는 실제 수집 일정(평일 12시 이후 · 12:10 ~ 17:40 30분마다 재시도 · 주말 · 공휴일은 직전 영업일 값).
- FAQPage 구조화 자료는 기존 seo 도구로.
- 작업 종류 ③: 요구마다 기능 테스트.

## 파일 계획
- apps/web/src/features/currencies/**
- apps/web/src/app/currencies/[code]/page.tsx
- apps/web/src/shared/seo/**
- packages/shared/src/domain/**
- .changeset/*.md
- *.test.ts · apps/web/e2e/** · .agents/e2e-map.json (test)
- .agents/specs/0345-currency-answer-faq/** · .agents/orchestration/TASKS.md

## 위험
- 판정 설명 문장이 기존 금지 문구와 겹칠 수 있음.

## 검증 계획
- 단위: 한 줄 답(높음 · 낮음) · 질문 수 규칙 · 대표 나라.
- e2e: 정적 HTML 한 줄 답 · FAQPage · 질문 넷 · 나라 페이지 링크.
- CI gate.

## 계획과 달라진 점
- packages/shared/src/domain/travel.ts: countryPath · priceGapSentence 를 0344 나라 페이지와 함께 쓰도록 옮김(두 벌 금지).
- apps/web/src/features/prices/country/**: 나라 FAQ 도 공통 FaqList 를 쓰게 바꿈.
- 질문 칸 위치: 시안은 통화 목록 아래지만 목록이 layout 에 있어 통화 코드를 몰라 상세 맨 끝(목록 위 · 출처 줄 위)에 둠 · 병렬 라우트는 하지 않음.
- 뒤에 main PR 에서 질문 답이 지운 판정 설명 문장을 다시 쓴 것이 드러나 0351 에서 고침.
