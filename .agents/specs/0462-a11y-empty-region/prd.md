# PRD: 무엇을 · 왜

## 문제
- 홈 탑승권 4장이 article 인데 안이 모두 낭독에서 숨겨져 낭독기에 빈 article 4개
- 통화 검색 combobox 의 aria-controls 가 목록이 열렸을 때만 붙음
- 접근성 2차(#551) 세 번째이자 마지막 PR (앞: 0460 · 0461)

## 목표
- 읽을 내용 없는 탑승권 장은 article 이 아니게 · 고른 장 링크가 있으면 그것만 읽힘
- combobox 의 aria-controls 가 열림 · 닫힘 모두 실제 목록 id 를 가리킴

## 비목표
- 클래스 · testid · 화면 · 높이 · 위치 변경

## 애매한 곳
- 목록이 닫히면 listbox 요소가 사라지는 경우 id 를 가리킬 요소를 유지하는 방식

## 완료 기준
- [ ] bash .agents/checks.sh PASS
- [x] 탑승권 접근성 트리에 빈 article 없음
- [x] aria-controls 가 열림 · 닫힘 모두 listbox 를 가리킴
- [x] 높이 · 위치 변화 없음
