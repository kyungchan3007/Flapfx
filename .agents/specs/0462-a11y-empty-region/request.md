# 요청 원문 (0462 · 접근성 2차 PR 3 빈 구역 · 검색 연결)

> 0460 과 같은 작업서 · 원문 전체: [../0460-a11y-intro-focus/request.md](../0460-a11y-intro-focus/request.md) (큐 qitem-20261204031109-e045dd0f238fe283 · 12-04 03:11Z) · 아래는 그중 이 PR 부분 그대로

## PR 3: 홈 탑승권 빈 구역 · 검색 연결 (`apps/web/src/features/home/hero/hero-passes.tsx` · `apps/web/src/features/currencies/search/currency-search.tsx`)
- 문제 1: 탑승권 4장이 `article` 인데 안이 모두 `aria-hidden` → 낭독기에 빈 article 4개 (고른 장의 링크만 읽힌다는 주석과 다름 · 실제 트리에 링크도 없음)
  - 고침: 읽을 내용 없는 장은 `article` 대신 `div` (또는 `aria-hidden`) · 고른 장 링크가 있으면 그것만 읽힘 · 클래스 · testid · 화면 그대로
- 문제 2: 통화 검색 `role="combobox"` 에 `aria-controls` 없음
  - 고침: 목록(listbox) id 를 `aria-controls` 로 · 목록이 닫혀도 id 유지
- 확인: hero-passes 트리에 빈 article 없음 · combobox 의 aria-controls 가 listbox 를 가리킴


## 이어 받은 지시
- "#590 develop 머지함 · 다음 PR 3(빈 구역 · 검색 연결) 진행해 줘" (claude-desktop · 12-04 03:43Z)
