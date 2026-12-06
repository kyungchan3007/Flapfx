# SDD — 어떻게

> 요구사항: [prd.md](prd.md) · 시안: 메인 폴더 `.tmp/sticky-mock/` 의 `s-390-cur-mk-top.png` · `s-390-cur-mk-sheet.png` · `s-390-cur-mk-scroll.png` · `s-320-cur-mk-top.png` · `s-430-cur-mk-top.png` · `s-1440-cur-mk-scroll.png` · 모음 `.tmp/mockup-sticky-v1.png` 의 A · C⑪ 만 · 덧씌우기 참고 코드 `.tmp/sticky-mock/mock.js`(chips · sheet · stick)

## 접근
- 휴대폰 칩 수(계산 · 훅)
  - 새 순수 함수: 칩 폭 목록 · 줄 폭 · 간격 · 더보기 폭 → 보이는 칩 수 (지금 통화는 늘 첫 칸 · 숨은 칩이 있으면 더보기 자리를 빼고 셈)
  - 새 훅: 칩 줄 폭과 칩 폭을 재서(ResizeObserver) 위 함수로 수를 정함 · 640 이상이면 지금 규칙(5개 + 더보기) 그대로
  - 재기 전(서버 첫 그림)도 줄은 한 줄 높이 고정 · 넘치는 칩은 잘라 숨김(가로 스크롤 없음) → 잰 뒤 칩 수만 바뀌고 줄 높이는 같음
- 휴대폰 더보기 → 바텀 시트
  - @hav/ui `SidePanel`(layout sheet) · `useSidePanel` 그대로 재사용 (Esc · 초점 가두기 · 스크롤 잠금 · 바깥 누름) · @hav/ui 는 바꾸지 않음
  - 새 부품 `chip-more-sheet.tsx`: 머리 · 닫기 · 설명 · 카드 2열 · 전체 목록 링크 · 고르기는 지금 칩 고르기(pick) 그대로
  - 더보기 버튼: 휴대폰은 시트(aria-haspopup="dialog") · 넓은 화면은 지금 상자 · 이름 "통화 N개 더 보기"
- 검색창 고정
  - sticky 는 부모 상자 안에서만 붙음 → 검색칸이 본문까지 감싸는 상자의 자식이 되게 틀(browse-layout)을 고침 · 넓은 화면 칩 자리 · 검색칸 폭(왼쪽 w-80)은 그대로
  - top = 메뉴 띠 높이(--hav-nav-h) · 붙은 동안만 바탕 · 아래 선 · 옅은 그림자(붙음 여부는 훅으로 · 자리 차지는 그대로라 아래가 튀지 않음)
  - 결과 목록: 붙은 상태에서 화면 높이 안으로 max-height(visualViewport 기준 · 자판 · 아래 띠 높이를 뺌)
- 색은 토큰만 · tsx 로직 없음 · 폭 계산은 lib · 훅

## 대안 · 트레이드오프
- 칩 줄을 가로 스크롤로 두고 그림자로 알림: 숨은 칩을 여전히 못 찾음 → 시안 A 로 정해짐
- 칩 줄까지 함께 붙이기: 화면을 많이 가림 → 검색창만(작업서)
- 시트를 새로 만들기: 이미 쓰는 공통 패널이 접근성 동작을 다 가짐 → 재사용

## 파일 계획
- lead: `.agents/specs/0494-chips-sticky/**`
- test (테스트 먼저)
  - `apps/web/src/features/currencies/chips/chip-fit.test.ts` (새로 · 칩 수 계산)
  - `apps/web/e2e/currency-chips-mobile.spec.ts` (새로 · 칩 수 · 시트 · 접근성)
  - `apps/web/e2e/currency-search-sticky.spec.ts` (새로 · 검색창 고정 · 결과 목록 · 높이 바뀜)
  - `.agents/e2e-map.json` 줄
  - 휴대폰 분기: `apps/web/e2e/currency-chips.spec.ts`
  - 검색 · 칩 틀 바뀜(currency-jump 이 칩 줄로)으로 깨지면: `apps/web/e2e/currency-redesign.spec.ts` · `a11y-first.spec.ts` · `pages.spec.ts`
  - 단위 테스트가 깨지면: `apps/web/src/checks/currency-switch.test.ts` · `apps/web/src/features/currencies/chips/recent-chips.test.ts`
- builder (구현)
  - `apps/web/src/features/currencies/chips/chip-fit.ts` (새로)
  - `apps/web/src/features/currencies/chips/use-chip-fit.ts` (새로)
  - `apps/web/src/features/currencies/chips/more-sheet/chip-more-sheet.tsx` (새로)
  - `apps/web/src/features/currencies/chips/more-sheet/use-chip-sheet.ts` (새로 · 필요하면)
  - `apps/web/src/features/currencies/chips/currency-chips.tsx` · `use-chip-row.ts` · `recent-chips.ts`
  - `apps/web/src/features/currencies/search/currency-search.tsx` · `use-currency-search.ts` · 새 `use-search-stuck.ts`
  - `apps/web/src/features/currencies/browse/browse-layout.tsx`
  - `.changeset/chips-sticky.md` (`@hav/web` patch)

## 계획 밖 변경 이유
- `apps/web/src/features/currencies/search/search-view.ts` (builder): 결과 목록 최대 높이 계산(자판 · 환율 띠 위)을 tsx · 훅 밖 순수 함수로
- 넓은 화면 칩 줄 끌어올림(-mt-16): 검색칸을 전폭 붙는 칸으로 빼면서 칩 줄을 지금처럼 같은 줄에 두려고 · 높이 · 겹침은 test 가 확인

## 위험
- 폭을 재서 칩 수가 바뀜 → 줄 높이 고정 · 서버 첫 그림에서 넘치는 칩은 잘라 숨김 · 바뀌는 것은 칩 수뿐
- 저장된 최근 통화를 읽기 전(ready 거짓)과 뒤의 칩 순서가 달라짐: 지금처럼 ready 전에는 줄을 숨김(globals.css) · 이번 작업에서 그 규칙 유지
- sticky 가 안 붙는 구조(부모가 짧음): 틀을 고치며 넓은 화면 배치가 바뀌지 않게 · 1440 시안과 같은 자리
- 휴대폰 자판이 결과 목록을 가림: visualViewport 높이로 목록 최대 높이
- 아래 "오늘 환율" 띠와 겹침: 결과 목록 최대 높이에서 띠 높이를 뺌
- 시트 안 링크 이동 뒤 스크롤 잠금이 남음: 고르면 먼저 닫고 이동(지금 상자와 같은 차례)

## 검증 계획
- 작업 종류: ③ 동작이 바뀜 · 사용자 조건(가로 스크롤 없음 · 높이 바뀜 없음) → 요구마다 기능 테스트
- 단위: 칩 수 계산(폭별 · 지금 통화 첫 칸 · 더보기 자리 · 칩 하나도 못 들어가는 폭 · 숨은 칩 0)
- e2e(휴대폰 + 넓은 화면): 320 · 390 · 430 칩 수 · 가로 스크롤 없음 · 시트 열고 닫기 · 초점 · 고르기 · 넓은 화면 상자 그대로 · 검색창 고정 위치 · 결과 목록 화면 안 · 높이 바뀜 없음
- 로컬 e2e 는 새로 쓰거나 고친 spec 만 · 전체 e2e 는 main 반영 PR
- 미리보기 320 ~ 1600 전 폭 겹침 · 넘침 · 넓은 글꼴 · 대비 (test)

## 계획과 달라진 점
