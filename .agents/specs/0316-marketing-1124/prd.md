# PRD: 무엇을 · 왜

## 문제
- 11-23 에 올린 유로 게시물이 어드민 알리기 탭에 없음
- 11-23 칸은 사용자가 직접 올린 게시물이 차지해 같은 날 칸이 겹침(폴더 규칙: 날짜 한 칸)

## 목표
- 유로 게시물 그림 · 문구를 docs/marketing/2026-11-24/ 칸에 추가
- 누르면 https://www.instagram.com/p/DgEa3g3j97X/ 로 이동

## 비목표
- 어드민이 같은 날 여러 폴더를 읽게 고치기
- 운영 화면 변경 · 새 테스트

## 애매한 곳
- 사용자 결정: 11-24 칸에 넣음

## 완료 기준
- `bash .agents/checks.sh` PASS
- develop 머지 뒤 main fast-forward
