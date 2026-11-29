# 계획

## 무엇을 · 왜
- 사용자가 쓴 README 시안(`깃허브_README_시안_Flapfx.md`)으로 README.md 를 바꾼다. 기술 선택 표의 "주소" 행만 뺀다.
- "주요 기능" 네 화면(홈 · 통화 · 직구 계산 · 여행 타이밍)을 움직이는 GIF 로 녹화해 정지 이미지 대신 넣는다.

## 애매한 곳
- "2개 더": 여행 물가 화면의 두 기능(여행 하루 예산 · 나라별 물가 노선)으로 봄 (가정 · 오늘 환율은 넣지 않음)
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
- [x] bash .agents/checks.sh PASS (로컬) · [ ] PR 최신 커밋 CI gate
- [x] GIF 여섯 장이 README 에서 보이고 한 장 3MB 이하 (홈 2.9MB · 통화 1.5MB · 직구 계산 0.9MB · 여행 타이밍 2.0MB · 하루 예산 0.9MB · 물가 노선 1.6MB)

## 허점
- spec:new 는 main 기준으로 번호를 매겨 develop 에만 있는 0403 · 0404 를 몰라 0403 을 줌 → 손으로 0405 로 바꿈 (0147 과 같은 허점 · develop 에만 있는 작업 번호)
- 이 환경에 ffmpeg 이 없어 Chrome 화면 녹화(CDP screencast) 프레임을 Pillow 로 묶음. 녹화 스크립트는 .tmp/gif (커밋 안 함)
