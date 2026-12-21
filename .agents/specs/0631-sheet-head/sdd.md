# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `apps/web/src/shared/sheet/detail-sheet.tsx` 안에 `SheetHead` 를 더해 export 함
  - 새 파일로 빼지 않음: 하네스의 웹 공통 부품 수(보호 파일)가 바뀜
- `SheetHead({ titleId, title, closeTestId, onClose, titleTestId, titleClass = SHEET_TITLE })`
  - 그리는 것은 안쪽 한 줄뿐: `<div className="flex items-center justify-between gap-3">` 안에 h2(id · data-testid · titleClass)와 닫기 버튼
  - 닫기 버튼: 지금 detail-sheet 의 것 그대로 (type="button" · data-side-close · data-testid=closeTestId · aria-label "닫기" · className · ✕ 는 aria-hidden)
  - titleTestId 는 선택. 안 넘기면 data-testid 를 달지 않음
  - onClose 는 `() => void`. 지금 onClick 에 바로 넘기는 모양을 유지함
- 바깥 머리(`data-side-head`)는 부품에 넣지 않고 쓰는 곳에 둠: 안에 설명 · 검색 칸이 있는 시트가 있고 안쪽 여백도 다름
- 쓰는 곳
  - DetailSheet · CitySheet: 바깥 머리의 className 을 `shrink-0 px-5 pt-5` 로 줄이고 안에 SheetHead (flex 가 안쪽 줄로 옮겨질 뿐 크기는 같음)
  - ChipMoreSheet: 안쪽 줄을 SheetHead 로. titleTestId="chip-sheet-title" · 아래 설명 글은 그대로
  - CurrencyMore: 안쪽 줄을 SheetHead 로. titleClass="text-[1.375rem] font-bold text-fg" · closeTestId="currency-sidebar-close" · 아래 내용은 그대로
- 필요 없어진 import(SHEET_TITLE)는 지움

## 대안 · 트레이드오프
- 닫기 버튼 className 만 상수로: 경고는 사라지지만 aria-label · data-side-close 를 화면마다 다시 적어야 함 → 줄 전체를 부품으로
- 바깥 머리까지 부품에: 시트마다 안쪽 내용과 여백이 달라 받는 값이 늘어남 → 안쪽 한 줄만

## 파일 계획
- apps/web/src/shared/sheet/detail-sheet.tsx
- apps/web/src/features/currencies/chips/more-sheet/chip-more-sheet.tsx
- apps/web/src/features/flights/calendar/city-sheet.tsx
- apps/web/src/features/currencies/more/currency-more.tsx
- .agents/specs/0631-sheet-head/**
- .agents/specs/0629-currency-mobile/sdd.md (빈 "커밋 경고 판단" 칸 채움)

## 계획 밖 변경 이유
-

## 위험
- CurrencyMore 의 시트는 닫힌 동안에도 서버 HTML 에 그려짐 → id · testid 가 달라지면 안 됨
- 열고 닫는 움직임이 `data-side-head` · `data-side-close` 를 찾아 씀 → 표시가 같은 요소에 남아야 함

## 검증 계획
- 작업 종류: 보이는 값이 바뀌지 않는 코드 정리 → 새 테스트 없음
- 지금 있는 스토리가 그대로 통과: sheet/detail-sheet · currencies(chips · side-panel · side-fly · browse-brief · fx-list · fx-sheet) · flights 시트. 기대값을 고치지 않음
- `node .agents/scripts/code-style-rules.mjs --repeats` 에서 닫기 버튼 줄이 없음
- 미리보기 390 · 1280 에서 네 시트의 제목 · ✕ 크기와 위치를 develop 미리보기와 비교 (test)
- changeset 없음: 방문자가 보는 화면이 바뀌지 않음
- 읽기 · 찾기 · CI 로그는 자리 서브에이전트

## 커밋 경고 판단
- 닫기 버튼(`press tap-44 grid size-11 …`): 묶음. 네 시트가 같은 모양이라 SheetHead 로
- `mx-auto max-w-page`: 그대로 둠. 폭은 이미 토큰
- `h-4 w-6 shrink-0`: 그대로 둠. 국기는 이미 공통 부품이고 크기만 넘김
- `mt-2 text-note`: 그대로 둠. 글자 모양은 이미 공통이고 위 간격만 겹침
- `text-small whitespace-nowrap text-fg-2`: 그대로 둠. 세 곳의 역할이 서로 다름

## 허점
- 0629 는 "커밋 경고 판단" 칸을 비운 채 머지됨. 리뷰 때 PR 댓글에 경고 목록이 없어(머지 뒤에 달림) 대조할 것이 없었음
