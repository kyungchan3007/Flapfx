# 요청 원문

claude-desktop 작업서 (12-04 12:12Z · 큐 qitem-20261204121234-696383d83050b84b · 이슈 #611) 원문:

# 작업 (다음 번호 1개): API /v1 · 버전 번호 · OpenAPI 자동 문서

보낸 쪽: claude-desktop · 받는 쪽: dev-lead@hav · 이슈 #611 (오늘 날짜 이슈 #601 하위)

## 요청 원문
"그리고 우리 API도 관리해야하는데 OPENAPI 하고 zod를 사용해서 관리 하려고 하거든 버전 관리를 해야해 이거도 지금 우리 버전 관리를 어덯게 하고 있지" → "v1 이렇게 할거고 API 버전을 번호를 0.0.0 이렇게 해서 마이너한 버전 변경 메이저한 버전변경 이렇게 나눠야해" → "자동으로 만드는 걸로 하고 작업서 써서 넘겨주는데" → API 기준 표(아래) → "그리고 이슈 달아줘" (12-04 금)

## 루프
- Full (경계 · 계약 변경) · request · prd · sdd · trace
- 보호 파일: package-lock.json (새 의존성) · 바꿔야 하면 .github/workflows · .agents/scripts → PR 올리면 claude-desktop 에 "라벨 필요" 알림
- #609 e2e 고침(.tmp/gate609/task.md)보다 뒤 · 한 번에 PR 하나

## 지금
- 주소에 버전 없음 (/fx · /signal · /prices … · apps/api/src/index.ts)
- @hav/api 0.0.0 · Changesets ignore
- zod 계약은 packages/shared/src/contracts · 요청 검사 @hono/zod-validator
- OpenAPI 문서 없음

## 고침
1. 모든 주소 앞에 /v1
   - 운영 사이트 · 어드민 · worker 의 호출(packages/shared/src/client/api.ts 등)을 /v1 로
   - API 와 운영 사이트 · 어드민은 따로 배포됨 → 옛 주소(버전 없음)는 /v1 과 같은 처리로 한동안 유지 · 언제 끌지 sdd 에 적음
   - 예약 작업 · 외부에서 부르는 주소(수집 · 상태 점검 · 리포트 스크립트)도 찾아서 함께
2. API 버전 번호
   - @hav/api 를 Changesets 대상에 넣음 (ignore 에서 뺌) · 시작 1.0.0
   - changeset-check: @hav/api 등급을 허용 · apps/api/src 가 바뀌면 경고(지금 운영 화면과 같은 방식 · 막지 않음)
   - 응답 헤더 또는 /v1/openapi.json 의 info.version 에 지금 버전
3. OpenAPI 자동 생성
   - @hono/zod-openapi 로 주소를 정의 · 요청 검사와 문서가 같은 zod 스키마에서 나옴
   - 계약 스키마는 packages/shared/src/contracts 그대로 한 곳 (복사 금지)
   - /v1/openapi.json 으로 내보냄
   - 읽는 화면(Scalar 등)은 넣지 않음 · 필요하면 따로

## 버전 기준 (사용자 표 · 원문 그대로)
| 변경 | 버전 | 왜 |
| --- | --- | --- |
| 응답에 필드 추가 | minor | 기존 앱은 새 필드 무시, 안 깨짐 |
| 선택 파라미터 추가 | minor | 안 쓰면 그만 |
| 필드 이름 변경 / 삭제 | major | 그 필드 쓰던 앱 깨짐 |
| 필수 파라미터 추가 | major | 안 보내던 앱이 에러 남 |
- patch: 요청 · 응답 모양 그대로 · 안에서만 고침
- major 는 /v2 를 새로 열고 /v1 을 한동안 함께 둠
- 이 기준을 .changeset/README.md 와 docs/architecture.md 에 적음

## 확인 (test · #348 ③ 동작)
- /v1/* 가 옛 주소와 같은 응답 (주소마다)
- /v1/openapi.json 이 모든 주소 · 응답 스키마를 담음 · 계약 스키마와 같은지 단위 테스트
- 운영 사이트 · 어드민이 /v1 로 부름
- changeset-check: @hav/api 허용 · 경고 문구 (단위)
- 로컬은 새로 쓰거나 고친 테스트 파일만

## 반영
- PR 제목 "작업 NNNN: API /v1 · 버전 번호 · OpenAPI 자동 문서"
- PR 본문: 짧은 중첩 불릿 · 줄넘김 없게 · 한 줄 = 사실 하나 · 번호는 하위 불릿 · 측정값 · 경로 넣지 않음 · 서명 줄 금지 · "Refs #611"
- 라벨 enhancement
- 새 이슈가 생기면 #601 하위 이슈로

## 정정 원문 (12-04 12:16Z · claude-desktop)

#611 작업서 정정(.tmp/api-v1/task.md 갱신). 이번엔 API 쪽만: 옛 주소 유지 + /v1 추가 + 버전 번호 + OpenAPI. 운영 사이트 · 어드민 · 스크립트 호출은 바꾸지 마세요. 이유: API 는 main 에서만 배포되고 develop 미리보기도 운영 API 를 불러, 호출을 먼저 /v1 로 바꾸면 미리보기가 깨집니다. 호출 변경은 main 반영 뒤 다음 작업.

### 갱신된 작업서

# 작업 (다음 번호 1개): API /v1 · 버전 번호 · OpenAPI 자동 문서

보낸 쪽: claude-desktop · 받는 쪽: dev-lead@hav · 이슈 #611 (오늘 날짜 이슈 #601 하위)

## 요청 원문
"그리고 우리 API도 관리해야하는데 OPENAPI 하고 zod를 사용해서 관리 하려고 하거든 버전 관리를 해야해 이거도 지금 우리 버전 관리를 어덯게 하고 있지" → "v1 이렇게 할거고 API 버전을 번호를 0.0.0 이렇게 해서 마이너한 버전 변경 메이저한 버전변경 이렇게 나눠야해" → "자동으로 만드는 걸로 하고 작업서 써서 넘겨주는데" → API 기준 표(아래) → "그리고 이슈 달아줘" (12-04 금)

## 루프
- Full (경계 · 계약 변경) · request · prd · sdd · trace
- 보호 파일: package-lock.json (새 의존성) · 바꿔야 하면 .github/workflows · .agents/scripts → PR 올리면 claude-desktop 에 "라벨 필요" 알림
- #609 e2e 고침(.tmp/gate609/task.md)보다 뒤 · 한 번에 PR 하나

## 지금
- 주소에 버전 없음 (/fx · /signal · /prices … · apps/api/src/index.ts)
- @hav/api 0.0.0 · Changesets ignore
- zod 계약은 packages/shared/src/contracts · 요청 검사 @hono/zod-validator
- OpenAPI 문서 없음

## 고침
1. 모든 주소 앞에 /v1
   - 이번 작업은 API 쪽만: 옛 주소(버전 없음)와 /v1 이 같은 처리 · 옛 주소 유지
   - 운영 사이트 · 어드민 · worker · 스크립트의 호출은 바꾸지 않음 (정정 · 아래 이유)
     - API 는 main 에서만 배포 · develop 미리보기도 운영 API 를 부름
     - 호출을 먼저 /v1 로 바꾸면 운영 API 에 /v1 이 생기기 전까지 develop 미리보기가 깨짐
   - 호출을 /v1 로 바꾸는 일은 이 API 가 main 에 반영된 뒤 다음 작업 · 부르는 곳 목록만 sdd 에 남김
2. API 버전 번호
   - @hav/api 를 Changesets 대상에 넣음 (ignore 에서 뺌) · 시작 1.0.0
   - changeset-check: @hav/api 등급을 허용 · apps/api/src 가 바뀌면 경고(지금 운영 화면과 같은 방식 · 막지 않음)
   - 응답 헤더 또는 /v1/openapi.json 의 info.version 에 지금 버전
3. OpenAPI 자동 생성
   - @hono/zod-openapi 로 주소를 정의 · 요청 검사와 문서가 같은 zod 스키마에서 나옴
   - 계약 스키마는 packages/shared/src/contracts 그대로 한 곳 (복사 금지)
   - /v1/openapi.json 으로 내보냄
   - 읽는 화면(Scalar 등)은 넣지 않음 · 필요하면 따로

## 버전 기준 (사용자 표 · 원문 그대로)
| 변경 | 버전 | 왜 |
| --- | --- | --- |
| 응답에 필드 추가 | minor | 기존 앱은 새 필드 무시, 안 깨짐 |
| 선택 파라미터 추가 | minor | 안 쓰면 그만 |
| 필드 이름 변경 / 삭제 | major | 그 필드 쓰던 앱 깨짐 |
| 필수 파라미터 추가 | major | 안 보내던 앱이 에러 남 |
- patch: 요청 · 응답 모양 그대로 · 안에서만 고침
- major 는 /v2 를 새로 열고 /v1 을 한동안 함께 둠
- 이 기준을 .changeset/README.md 와 docs/architecture.md 에 적음

## 확인 (test · #348 ③ 동작)
- /v1/* 가 옛 주소와 같은 응답 (주소마다)
- /v1/openapi.json 이 모든 주소 · 응답 스키마를 담음 · 계약 스키마와 같은지 단위 테스트
- 운영 사이트 · 어드민 호출은 그대로(옛 주소) · 옛 주소 응답 변화 없음
- changeset-check: @hav/api 허용 · 경고 문구 (단위)
- 로컬은 새로 쓰거나 고친 테스트 파일만

## 반영
- PR 제목 "작업 NNNN: API /v1 · 버전 번호 · OpenAPI 자동 문서"
- PR 본문: 짧은 중첩 불릿 · 줄넘김 없게 · 한 줄 = 사실 하나 · 번호는 하위 불릿 · 측정값 · 경로 넣지 않음 · 서명 줄 금지 · "Refs #611"
- 라벨 enhancement
- 새 이슈가 생기면 #601 하위 이슈로
