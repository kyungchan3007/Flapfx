# 요청 원문

claude-desktop 작업서 (12-04 12:12Z · 큐 qitem-20261204121234-2e76aba637f1c2b6 · 이슈 #612 · 12-04 13:36Z 시작 지시) 원문:

# 작업 (다음 번호 1개): 공통 UI(@hav/ui) 버전 관리

보낸 쪽: claude-desktop · 받는 쪽: dev-lead@hav · 이슈 #612 (오늘 날짜 이슈 #601 하위)

## 요청 원문
"UI 관리는 (아래 표) 이기준으로 이제 해주면 좋을거 같아" → "그리고 이슈 달아줘" (12-04 금)

## 루프
- Quick · 계약 변경 없음 · 화면 변화 없음
- 보호 파일: .agents/scripts/changeset-check.mjs → PR 올리면 claude-desktop 에 "라벨 필요" 알림
- #609 e2e 고침 · API /v1(#611) 과 파일이 겹치면(.changeset/README.md · changeset-check) 순서대로 · 한 번에 PR 하나

## 지금
- @hav/ui 0.0.0 · 공통 부품 31개(packages/ui/src/components)
- 부품을 바꿔도 변경 기록은 @hav/web 에만 씀 · changeset-check 가 @hav/web 말고는 빼라고 경고

## 고침
1. @hav/ui 를 Changesets 대상으로 · 시작 1.0.0 · packages/ui/CHANGELOG.md
2. 부품 변경 PR 은 "@hav/ui" 등급을 적음 · 운영 화면이 바뀌면 "@hav/web" 줄도 함께
3. changeset-check: packages/ui/src 가 바뀌었는데 @hav/ui 줄이 없으면 경고(막지 않음) · @hav/ui 허용
4. 기준을 .changeset/README.md 에 표로 적음
- 태그 · 릴리스는 이번에 하지 않음(워크플로 그대로)

## 버전 기준 (사용자 표 · 원문 그대로)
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

## 확인 (test · #348 ③ 동작)
- changeset-check: ui 바뀜 · @hav/ui 줄 없음 → 경고 · 있으면 조용 · @hav/ui 허용 (단위)
- release:version 이 @hav/ui 버전 · CHANGELOG 를 씀 (임시 변경 기록으로 한 번 · 결과는 되돌림)
- 로컬은 새로 쓰거나 고친 테스트 파일만

## 반영
- PR 제목 "작업 NNNN: 공통 UI 버전 관리"
- PR 본문: 짧은 중첩 불릿 · 줄넘김 없게 · 한 줄 = 사실 하나 · 번호는 하위 불릿 · 서명 줄 금지 · "Refs #612"
- 라벨 enhancement
- 새 이슈가 생기면 #601 하위 이슈로
