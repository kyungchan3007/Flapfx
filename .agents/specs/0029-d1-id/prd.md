# PRD: 무엇을 · 왜

## 문제
- API 설정에 실제 D1 데이터베이스 id 가 없어 배포 · 원격 마이그레이션이 사용자 DB 를 쓰지 못함

## 목표
- 사용자가 만든 D1 `hav-db` 의 id 를 API 설정에 연결

## 비목표
- 유료 플랜 · 사용자 도메인 연결 없음 (무료 주소 사용)

## 애매한 곳
- 주소: 사이트 `tripfx.pages.dev` · API `tripfx-api.developfff.workers.dev` (사용자 결정: 무료 주소)
- database_id 는 계정 접근 없이 쓸 수 없는 식별자라 비밀값이 아님 (가정)
- 보호 파일(wrangler.jsonc) 변경: 사용자 결정으로 승인 · 라벨은 에이전트

## 완료 기준
- 계정의 `hav-db` 와 설정 id 가 같음
- 게이트 · CI 통과
