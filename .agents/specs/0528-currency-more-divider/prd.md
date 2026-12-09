# PRD: 무엇을 · 왜

## 문제 · 목표
- /currencies · /currencies/{코드} "다른 나라 통화 보기" 사이드바 · 휴대폰 시트 목록의 줄 사이 밑줄 양 끝이 위로 휨
  - 줄 링크 하나에 둥근 모서리(rounded-[0.5rem])와 밑줄(border-b border-line)이 함께 있어서 (작업 0356 · 11-25 부터)
- 목표: 밑줄은 끝까지 일직선 · 선택 · 올림 배경은 지금처럼 둥글게

## 애매한 곳
- 마지막 줄 밑줄: 지금은 모든 줄에 있음 → 그대로 둠 (확인됨: 작업서 "지금과 같게")
- 다른 화면의 같은 모양 줄은 범위 밖 (가정)

## 완료 기준
- [ ] bash .agents/checks.sh PASS
- [ ] 밑줄이 줄 바깥 li 에 있고 Link 에는 없음
- [ ] Link 의 rounded · hover 배경 · aria-current 배경 그대로
- [ ] 줄 높이 · 위치 · 간격 전후 같음
- [ ] 링크 이름 · 키보드 초점 · aria-current 그대로 · 밑줄 색은 border-line 토큰 그대로
- [ ] 변경 기록 "@hav/web": patch 한 줄
