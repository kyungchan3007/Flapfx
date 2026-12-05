# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- airfare-calendar.css 세 곳에 `var(--hav-ring)` 2px 고리 다시 적음
- 고리 색을 늘 미리 정해 transition-colors 로 중간 색이 보이던 것 막음
- 어두운 채움 위 흰 고리는 토큰(--hav-ring-on-dark)으로 두고 현재 통화 칩 · 현재 나라 단추에 적용
- 패치(버그) PR 제목

## 파일 계획
- apps/web/src/features/travel-price/components/airfare-calendar.css
- packages/ui/src/** (pick-chip · field · select · nav-bar · tokens.css)
- apps/web/src/features/{home,travel-price,import-calc}/** (select · 입력 칸 고리 값이 있으면)
- apps/web/e2e/** (test)
- .agents/specs/0271-focus-ring-fix/** · .agents/orchestration/TASKS.md

## 위험
- 층 밖 규칙이 있는 다른 CSS 파일에서 같은 회귀 재발

## 검증 계획
- 새 e2e focus-ring: 6페이지를 Tab 으로 끝까지 걸으며 모든 초점 요소에 고리 · 2px · 간격 2px(또는 안쪽 -4px) · 밝은 면 #2438A8 · 어두운 면 흰색 · 마우스 클릭엔 고리 없음
- 면이 어두운지는 상대 휘도로 판정 · 색 전환이 끝난 뒤 읽음

## 계획과 달라진 점
- apps/web/src/features/currencies/components/currency-chips.tsx 수정: 선택된 통화 칩 안쪽 고리가 파랑이라 보이지 않아 흰색으로
- .agents/e2e-map.json 에 focus-ring.spec 추가
- 허점: 0269 에서 층 밖 `all:unset` CSS 를 확인하지 않았고 고리를 지키는 기능 테스트가 없어 gate 통과 · 이번에 기능 e2e 추가
