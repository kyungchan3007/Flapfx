# PRD: 무엇을 · 왜

## 문제
- 이슈 #117: Google Search Console 에 사이트가 등록되지 않아 색인 · 사이트맵 상태를 볼 수 없음

## 목표
- 사용자 요청: Search Console 확인 · 등록을 에이전트가 진행
- tripfx.pages.dev 소유권 확인 · 사이트맵 제출

## 비목표
- 도메인 DNS 방식 (pages.dev 에서 불가)

## 애매한 곳
- 메타 태그 방식 선택: Pages 가 .html 주소를 리다이렉트해 파일 방식이 어려움
- 태그를 layout 에 둠 (가정: metadata.verification 표준 위치)
- 확인 값은 공개 값이라 비밀 아님 · 지우면 확인이 풀림

## 완료 기준
- bash .agents/checks.sh PASS
- 운영 HTML 에 태그 · Search Console 확인 성공 · 사이트맵 제출
