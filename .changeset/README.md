# 변경 기록 (Changesets · 작업 0313)

운영 사이트(`@hav/web`) · API(`@hav/api` · 작업 0474) · 공통 UI(`@hav/ui` · 작업 0475) · 범용 패키지(`@hav/shared` · 작업 0481 · `@hav/edge` · 작업 0483)의 버전을 이 폴더로 관리한다. 어드민(`@hav/admin`)은 버전 관리 대상이 아니다(`config.json` 의 `ignore`).

## API 버전 기준
- 지금 버전은 응답 머리글 `x-api-version` 과 `/v1/openapi.json` 의 `info.version`

| 변경 | 버전 | 왜 |
| --- | --- | --- |
| 응답에 필드 추가 | minor | 기존 앱은 새 필드 무시, 안 깨짐 |
| 선택 파라미터 추가 | minor | 안 쓰면 그만 |
| 필드 이름 변경 / 삭제 | major | 그 필드 쓰던 앱 깨짐 |
| 필수 파라미터 추가 | major | 안 보내던 앱이 에러 남 |
- patch: 요청 · 응답 모양 그대로 · 안에서만 고침
- major 는 /v2 를 새로 열고 /v1 을 한동안 함께 둠


## 공통 UI 버전 기준
| 버전 | 뜻 | 기준 |
| --- | --- | --- |
| patch (0.0.X) | 버그 수정 | 겉보기 동작 그대로, 안에서만 고침 |
| minor (0.X.0) | 기능 추가 | 더해지기만 함. 기존 사용법 안 깨짐 |
| major (X.0.0) | 깨지는 변경 | 기존 사용법이 안 통함 |

공통 UI 컴포넌트 예 (버튼)

| 변경 | 버전 | 왜 |
| --- | --- | --- |
| hover 색 버그 고침 | patch | 쓰는 법 그대로 |
| size="lg" 옵션 추가 | minor | 기존 버튼은 그대로, 새 옵션은 원하면 씀 |
| color prop 이름을 variant로 바꿈 | major | 기존 color= 쓰던 앱이 다 깨짐 |
| 버튼 기본 padding을 키움 | 애매 → 보통 major | 레이아웃이 틀어질 수 있으면 깨지는 변경 취급 |

## 범용 패키지(@hav/shared · @hav/edge) 버전 기준
기준은 "쓰는 쪽 코드가 깨지나"

| 버전 | 기준 |
| --- | --- |
| patch (0.0.X) | 안에서만 고침 |
| minor (0.X.0) | 함수 · 타입 · 내보내기 경로 추가 |
| major (X.0.0) | 이름 바꿈 · 삭제 · 계약 모양 바뀜 |

- 계약(`src/contracts`) 변경은 위 "API 버전 기준"과 함께 봄

## 언제 쓰나
- 운영 화면의 기능이나 디자인이 바뀌는 PR — `apps/web/src` · `packages/ui` · `packages/shared` 를 바꿔 운영 화면이 달라질 때
- 공통 UI 부품(`packages/ui/src`)이 바뀌는 PR — `"@hav/ui"` 로 (등급은 위 "공통 UI 버전 기준")
  - 운영 화면도 달라지면 `"@hav/web"` 줄을 함께
- 범용 패키지(`packages/shared/src` · `packages/edge/src`)의 코드가 바뀌는 PR — `"@hav/shared"` · `"@hav/edge"` 로 (등급은 위 "범용 패키지(@hav/shared · @hav/edge) 버전 기준")
  - 쓰는 쪽 `package.json` 의 선언은 `"@hav/shared": "*"` 로 적음 (번호가 올라도 쓰는 쪽이 따라 오르지 않게)
- API 의 요청 · 응답 · 동작이 바뀌는 PR — `"@hav/api"` 로 (등급은 위 "API 버전 기준")
- 쓰지 않는 PR: 자료(geo 측정 · 알리기 초안) · 문서 · 어드민 · 테스트만 바뀌는 PR · 평일 다시 빌드

## 쓰는 법
```bash
npx changeset          # 대화형 — @hav/web 고르고 patch / minor 고르고 한 줄 설명
```
또는 이 폴더에 파일을 직접 만든다 (이름은 아무거나 · 예: `0313-price-route.md`):
```md
---
"@hav/web": minor
---

여행 물가 노선에 다른 나라 보기 단추를 더함
```
- minor: 기능이 생기거나 바뀜 · patch: 디자인 수정 · 버그 수정 · major: 크게 갈아엎음
- 설명은 방문자가 읽어도 알 수 있게 한국어 한 줄 (내부 용어 · 작업 번호 없이)

## 버전 올리기 → 릴리스 (main 반영 때)
1. develop 에서 `npm run version` — 쌓인 파일을 모아 `apps/web/package.json` 버전을 올리고 `apps/web/CHANGELOG.md` 를 씀 · 파일은 지워짐
   - 공통 UI 기록이 있으면 `packages/ui/package.json` · `packages/ui/CHANGELOG.md` 도 같이 (태그 · 릴리스는 없음)
2. 그 커밋을 develop 에 올린 뒤, main 반영 PR(반영용 브랜치에 골라 cherry-pick · team.md "main 반영")에 함께 넣는다
3. main 에 올라가면 `.github/workflows/release-web.yml` 이 `web-v<버전>` 태그와 GitHub 릴리스를 만듦 (글은 CHANGELOG 의 그 버전 칸)
