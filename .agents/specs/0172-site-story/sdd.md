# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- 요약 내용은 `features/log/lib/story.ts` 상수(단계 제목 · 불릿 · 출처) · 화면은 상수를 그림
- 테스트가 상수의 숫자 · 사건이 `docs/project-facts.md` 에 있는지 확인
- 글은 기능 나열 대신 실제 사건에서 설계가 나온 과정 (D1 읽기 한도 초과 → 색인 · 캐시, 예비 값으로 재시도를 건너뛴 일 → 공식 값 기준 판단)
- 디자인은 0168 ~ 0170 새 디자인 그대로 (하늘 종이 · font-display 큰 제목 · 단계 번호 · 테두리 상자 없음)
- 담당: test 먼저(상수 구조 · 숫자 출처 · 구간 위치 · README 필수 항목 · 금지 단어) · builder 구현

## 파일 계획
- .agents/specs/0172-site-story/**
- .agents/orchestration/TASKS.md
- apps/web/src/features/log/**
- apps/web/src/app/log/page.tsx
- README.md
- apps/web/e2e/**

## 위험
- project-facts 갱신 없이 글을 고치면 테스트 실패 또는 근거 없는 숫자

## 검증 계획
- story 상수 · README 테스트 · e2e 작업실 구간
- bash .agents/checks.sh

## 계획과 달라진 점
- 기록 없음
