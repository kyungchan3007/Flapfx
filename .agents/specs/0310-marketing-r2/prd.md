# PRD: 무엇을 · 왜

## 문제
- 어드민 알리기 탭 그림을 main raw 주소에서 읽어, 운영 반영 PR 이 늦으면 그림이 보이지 않음
- geo 가 인스타 게시용 그림을 R2 버킷(flapfx-ig · 공개)에 올리기 시작

## 목표
- 알리기 탭 그림을 R2 공개 주소 `{YYYY-MM-DD}.jpg` 에서 읽음
- 그날 R2 파일이 없으면(이전 묶음) main raw 주소(`docs/marketing/{day}/image.png`)로 되돌림

## 비목표
- 운영 사이트 화면 변경
- 새 e2e(어드민 · 바깥 주소)

## 애매한 곳
- 되돌리는 방법: 브라우저에서 R2 그림이 안 열리면 raw 로 바꾸는 방식 권함(빌드가 바깥 주소에 기대지 않음) · 최종 선택은 builder
- R2 공개 주소 · 버킷 이름은 비밀값 아님: 상수 한 곳(가정)
- 사용자 결정: 어드민 작업이라 develop 머지 뒤 바로 main fast-forward

## 완료 기준
- `bash .agents/checks.sh` PASS
- 알리기 탭 그림이 R2 주소 · 없으면 raw 주소
