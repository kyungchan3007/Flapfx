# PRD: 무엇을 · 왜

> 이슈 #751 (날짜 이슈 하위) · Quick · 패치(버그)

## 문제 · 목표
- 운영 수집에서 IMF 두 지표 요청이 403 으로 실패 · 대만 물가 수준 0건 · /v1/prices/levels 에 대만 없음
- Workers fetch 는 User-Agent 머리글을 붙이지 않음 · IMF 는 User-Agent 가 빈 요청을 403 으로 막음
- 0534 때 "브라우저 User-Agent 면 403" 을 보고 머리글을 아예 뺀 것이 원인
- 브라우저가 아닌 짧은 User-Agent 를 붙여 운영 수집이 다시 받게

## 요구
1. IMF 요청에 브라우저가 아닌 짧은 User-Agent 머리글(flapfx-collector)
2. 주소 · 응답 해석 · 저장은 그대로
3. 머리글 설명 주석을 사실대로 고침

## 애매한 곳
- 로컬 확인: User-Agent 빈 값 403 · curl 기본값 200 · flapfx-collector 200 (12-11)
- 운영 다시 수집 · 운영 반영은 사용자가 정함

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 CI gate)
- [ ] 단위 테스트: IMF 요청에 User-Agent 머리글이 붙음 · 브라우저 값 아님
