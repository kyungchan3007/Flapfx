# PRD: 무엇을 · 왜

## 문제
- 사이트 · API 주소 이름이 정해지지 않음
- 에이전트가 사용자가 거절한 saju-me 서브도메인을 거듭 권함

## 목표
- 사이트 `tripfx.pages.dev` · API `tripfx-api.developfff.workers.dev` 를 설정 · 문서에 반영

## 비목표
- saju-me 도메인 사용 없음 (사용자 결정)

## 애매한 곳
- 사이트 주소: 사용자 결정
- API 이름 tripfx-api: 사이트 이름에 -api 를 붙인 가정
- 2026-10-28 기준 두 주소 모두 비어 있음 · 만들 때 다시 확인
- 보호 파일(wrangler.jsonc) 변경: 사용자 결정으로 승인 · 라벨은 에이전트

## 완료 기준
- Worker 이름 `tripfx-api` · 문서 주소 갱신
- 게이트 · CI 통과
