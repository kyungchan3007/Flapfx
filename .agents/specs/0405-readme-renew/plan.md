# 계획

## 무엇을 · 왜
- 사용자가 쓴 README 시안(`깃허브_README_시안_Flapfx.md`)으로 README.md 를 바꾼다. 기술 선택 표의 "주소" 행만 뺀다.
- "주요 기능" 네 화면(홈 · 통화 · 직구 계산 · 여행 타이밍)을 움직이는 GIF 로 녹화해 정지 이미지 대신 넣는다.

## 애매한 곳
- 기준 브랜치: main (확인됨: develop 의 리팩토링 #482 는 빼야 함)
- 녹화 대상: 운영 flapfx.com 화면 (가정 · 운영과 같은 화면 · 확인 목적이 아니라 README 자료)
- GIF 크기: 한 장 3MB 이하 · 폭 720px 안팎 (가정 · README 로딩)
- 정지 이미지(docs/images/screens/*.png)는 지우지 않고 둔다 (가정)

## 파일 계획
- README.md
- docs/images/screens/*.gif
- .agents/specs/0405-readme-renew/**

## 계획 밖 변경 이유

## 완료 기준
- [ ] bash .agents/checks.sh PASS
- [ ] GIF 네 장이 README 에서 보이고 한 장 3MB 이하

## 허점
-
