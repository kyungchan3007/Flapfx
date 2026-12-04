# PRD — 무엇을 · 왜

> 원문(request.md)을 옮긴 파생 문서. 요구 충족 판정 기준은 언제나 원문이다

## 문제
- API 주소에 버전이 없어 깨지는 변경을 하면 운영 사이트 · 어드민이 바로 깨짐
- @hav/api 는 버전 번호가 없음(0.0.0 · Changesets ignore) · 무엇이 언제 바뀌었는지 기록이 없음
- API 문서가 없음 · 요청 검사(zod)와 문서가 따로 놀 위험

## 목표
- 모든 API 주소가 /v1 아래에서 답함 · 옛 주소(버전 없음)도 같은 처리로 한동안 유지
- @hav/api 가 Changesets 대상 · 1.0.0 시작 · 버전 기준표(minor · major · patch)를 문서에 적음
- 응답 헤더와 /v1/openapi.json info.version 에 지금 API 버전
- /v1/openapi.json 이 같은 zod 계약(packages/shared/src/contracts)에서 자동으로 나옴

## 비목표
- 부르는 쪽(운영 사이트 · 어드민 BFF · 공용 클라이언트 · 스크립트 · 워크플로)을 /v1 로 바꾸기 (12-04 정정 · API 는 main 에서만 배포되고 develop 미리보기도 운영 API 를 불러 먼저 바꾸면 미리보기가 깨짐 · main 반영 뒤 다음 작업)
- 옛 주소 끄기 (따로 작업 · 조건은 sdd)
- 문서 읽는 화면(Scalar 등)
- 응답 모양 · 동작 변경 (이번 버전은 1.0.0 그대로 같은 응답)
- API 태그 · 릴리스 워크플로

## 애매한 곳
- 버전 노출 방식: 헤더 x-api-version 과 info.version 둘 다 (가정 · 작업서는 "또는")
- /health 도 /v1/health 로 같이 엶 · 배포 점검은 옛 주소도 계속 답함 (가정)
- 옛 주소 끄는 시점: 다음 작업에서 호출이 모두 /v1 로 옮겨지고 운영 · 어드민 배포가 끝난 뒤 사용자 결정 (가정 · sdd 위험 칸)

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 CI gate)
- [ ] /v1/* 가 옛 주소와 같은 응답 (주소마다 · 단위)
- [ ] 어드민 열쇠가 /v1 주소에도 똑같이 걸림 (단위 · 보안)
- [ ] /v1/openapi.json 이 모든 주소 · 응답 스키마를 담고 계약 스키마와 같음 (단위)
- [ ] changeset-check 가 @hav/api 를 허용 · apps/api/src 가 바뀌고 @hav/api 줄이 없으면 경고 (단위)
- [ ] 버전 기준표가 .changeset/README.md · docs/architecture.md 에 있음
