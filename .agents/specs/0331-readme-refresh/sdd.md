# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 화면 4장 1440×900 촬영: 홈 · 통화(USD) · 직구 계산은 운영 flapfx.com, 넷째 칸은 어드민 "만드는 방식"(로컬 개발 서버 · 개발 표시 가림)
- 본문 사실을 운영 · 저장소와 대조해 수정
- 그림 원본(svg) 수정 뒤 png 를 2배로 다시 그림

## 파일 계획
- README.md
- docs/images/screens/*.png (workroom.png → admin.png)
- docs/images/architecture.png · docs/images/src/architecture.svg
- docs/images/geo-flow.png · docs/images/src/geo-flow.svg
- .agents/specs/0331-readme-refresh/**

## 위험
- 화면이 바뀌어도 README 이미지가 따라가지 않는 문제의 재발: 메뉴 · 주소 이동 때 README 도 확인

## 검증 계획
- README 검사(site-story.test.ts)
- CI gate

## 계획과 달라진 점
- 넷째 칸 어드민 화면은 막아 둔 화면이라 운영 /flights 화면으로 다시 바꿈(0332)
- 검사를 맞추려고 넣은 어드민 주소 표기를 다시 지움(0333)
