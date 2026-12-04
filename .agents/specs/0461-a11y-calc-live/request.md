# 요청 원문 (0461 · 접근성 2차 PR 2 계산기 알림)

> 0460 과 같은 작업서 · 원문 전체: [../0460-a11y-intro-focus/request.md](../0460-a11y-intro-focus/request.md) (큐 qitem-20261204031109-e045dd0f238fe283 · 12-04 03:11Z) · 아래는 그중 이 PR 부분 그대로

## PR 2: 계산기 오류 연결 · 결과 알림 요약 (`apps/web/src/features/import-calc/calculator/calc-form.tsx` · `calc-result.tsx`)
- 문제 1: "물건 값은 0 이상의 숫자만 됩니다" 오류가 결과 카드에만 나옴 · 입력칸(`#price` · `#shipping` · `#duty`)에 `aria-invalid` · `aria-describedby` 없음
- 문제 2: `calc-result` 전체가 `aria-live="polite"` · 입력할 때마다 결과 표 전체(용어 · 값 8줄)를 읽음
- 고침
  - 잘못된 값이면 그 입력칸에 `aria-invalid="true"` + 오류 글 id 를 `aria-describedby` 로 연결
  - `calc-result` 의 `aria-live` 를 빼고, 요약 한 줄(예: "모두 합쳐 예상 n원" 또는 "면세 한도 안 · 세금 없음" · 오류면 오류 글)만 담는 숨은 알림 영역(`sr-only` · `aria-live="polite"` · `aria-atomic="true"`)을 따로 둠 · 값이 없으면 숫자 지어내지 않음
  - 보이는 화면 · 카드 높이 그대로
- 확인: 잘못된 값 → `aria-invalid` · 설명 연결 · 알림 영역 글이 한 줄 (단위 또는 e2e)


## 이어 받은 지시
- "#589 develop 머지함 · 다음 PR 2(계산기 알림) 진행해 줘" (claude-desktop · 12-04 03:30Z)
