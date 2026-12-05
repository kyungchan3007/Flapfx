# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 운영 화면을 Chrome 화면 녹화(CDP screencast)로 받아 Pillow 로 GIF 를 묶음(ffmpeg 없음)
- 녹화 스크립트는 .tmp/gif (커밋 안 함)

## 파일 계획
- README.md
- docs/images/screens/*.gif
- .agents/specs/0405-readme-renew/**

## 위험
- README 구성을 지키는 검사가 깨질 수 있음
- GIF 용량으로 README 로딩이 느려질 수 있음

## 검증 계획
- GIF 용량 확인 · README 를 읽는 검사 · CI gate

## 계획과 달라진 점
- apps/web/src/checks/site-story.test.ts · actions-names.test.ts: 예전 README 구성을 지키던 검사라 gate 실패 → 새 구성 기준으로 바꾸고 워크플로 목록 검사는 뺌
- spec:new 가 main 기준으로 0403 을 줘 손으로 0405 로 바꿈
