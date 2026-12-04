# 요청 원문 (0466 · /about 누가 만드나요 카드 삭제)

> 출처: claude-desktop 작업서 그대로 (큐 qitem-20261204060850-7406b6fca08301e9 · .tmp/about-maker-mock/task.md · 12-04 06:08Z) · 작업서의 0465 예상 번호는 data 점검이 먼저 써서 0466

## 작업서 (작업 0466): /about "누가 만드나요" 카드 삭제

## 요청 원문
"아 그리고
* 누가 만드나요
사람 한 명과 AI 에이전트 팀이 함께 만듭니다. 만드는 과정은 [작업실](https://admin.flapfx.com/log)에 공개합니다.
이거 지우자" → (시안 확인) → "넘겨" (12-04 금)

## 루프
- Quick · 계약 변경 없음 · 보호 파일 없음 · 시안 확인함
- 한 번에 PR 하나: 직구 세금 제목 줄임(0464) develop 머지 뒤 시작
- PR 하나 · gate 통과 뒤 claude-desktop 에 알림

## 고침
- `apps/web/src/features/about/criteria.ts` 의 `ABOUT_CARDS` 에서 `id: "maker"` 카드 삭제 (8개 → 7개)
- 카드의 링크 처리(`link` · "작업실" → 어드민)가 이 카드에만 쓰였으면 남는 코드 · 주석 정리
- 배치: 그대로 (넓은 화면 2열 · 마지막 줄 "방문 통계" 한 장 · 오른쪽 빈칸 그대로)
- 다른 카드 문구 · 순서 그대로

## 시안
- `.tmp/about-maker-mock/mock-w1440.png` · `mock-w390.png` (지금 → 지운 뒤)

## 테스트 (#348 ① 문구 · 새 테스트 없음 · 기존 기대값만 맞춤)
- `features/about/criteria.test.ts`: maker 카드 · 링크 테스트
- `checks/no-photos.test.ts` · `checks/pages-redesign.test.ts`: "기준 카드 8개" → 7개
- `e2e/pages.spec.ts`: "누가 만드나요" 작업실 링크 테스트 삭제
- 로컬은 고친 테스트 파일만

## 접근성
- 카드 목록 구조 · 제목 단계 그대로 · 링크 하나 줄어듦 외 변화 없음

## 반영
- PR 제목 "작업 NNNN: 문구 수정"
- PR 본문: 불릿 한 줄 = 사실 하나 · 명사형 · 이유 · 세부 넣지 않음 · 서명 줄 금지
- 라벨 design

