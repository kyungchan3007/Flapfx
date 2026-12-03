# 요청 원문 (0456 · #572 중복 4건 공통으로 빼기)

> 출처: claude-desktop 작업서 그대로 (큐 qitem-20261203161454-a5bbf8f40502ab9c · .tmp/dup-common/task.md · 12-03 16:14)

## 작업서 (작업 0456 · PR 2개): #572 중복 4건 공통으로 빼기

## 요청 원문
- "그리고 이슈중에 공통으로 뺼 후보 이거 아직 안한거지"
- "https://github.com/kyungchan3007/agents-auto-web/issues/572 이거 해야지"

## 배경
- ③ 중복 코드 기록(#573)이 처음 찾은 4건 · #572 첫 댓글 · 네 건 모두 "공통으로 뺌" 체크(12-04 사용자 결정)
- 코딩 규칙: 운영 · 어드민이 같이 쓰면 범용 패키지 · 한 도메인 안이면 그 도메인 공통

## 루프
- Quick × 2 (동작 · 화면 변화 없음 · 옮기기만) · 보호 파일 없음 예상 · 라벨 `enhancement` · Refs #572 #570
- main 반영 없음 · develop 머지까지 · PR 하나씩

## PR A: 기본 스타일 공통 (#572 1 · 2번)
- 겹침: `apps/admin/src/app/globals.css` 25~64줄 ↔ `apps/web/src/app/globals.css` 9~48줄 (html · body 기본: 바탕 토큰 · 가로 넘침 clip · color-scheme · keep-all 줄바꿈 · 글꼴 매끄럽게 · 바닥 띠 아래 붙이기 flex · main:focus 선 없음 · prefers-reduced-motion)
- 옮길 곳: `packages/ui` 안 기본 스타일 파일 하나(예: `src/styles/base.css`) · package.json exports 경로 · ② 의 `sideEffects` 목록에 CSS 로 넣기(빠지면 번들에서 사라짐 · 주의)
- 두 앱 globals.css 는 그 파일을 불러오고, 앱마다 다른 줄만 남김 (바탕 토큰 · 글꼴 변수가 앱마다 다르면 변수로 받음 · 어드민 `.adm` 틀과 충돌 없게)
- 확인: 운영 · 어드민 빌드 CSS 결과에서 규칙이 빠지지 않음 · 375 · 1280 화면 develop 과 같음(어드민 포함) · 움직임 줄이기 · 한국어 줄바꿈 동작 그대로 · 스토리북(ui · web · admin) 테마 그대로

## PR B: 여행지 고르기 훅 공통 (#572 3 · 4번 · `apps/web/src/shared/trip/`)
- 겹침 1: `use-pick-trip.ts` 53~66줄 ↔ `use-trip-switcher.ts` 35~47줄 (검색 목록 화살표 위아래 · Enter 로 고르기 · 목록 키보드 이동)
- 겹침 2: `use-pick-trip.ts` 37~47줄 ↔ `use-trip-switcher.ts` 24~33줄 (localStorage 안전하게 열기 · 고른 여행지 저장 · PICK_EVENT 알림)
- 옮길 곳: 같은 폴더 `shared/trip/` 안
  - 저장 · 알림: 순수 함수 또는 작은 함수(예: `save-picked-trip.ts`) · 단위 테스트
  - 목록 키보드: 커스텀 훅(예: `use-list-keys.ts` · combobox 화살표 · Enter · 순환) · 단위 테스트
- 두 훅은 그것을 불러 씀 · 동작 · 접근성(aria-activedescendant 등) 그대로
- 코딩 규칙: tsx 에 로직 없음 · hooks 평평하게 금지(도메인 폴더 안) · barrel 없음
- 확인: 키보드로 여행지 고르기(인트로 · 홈 · 여행 물가 시트) 동작 같음 · 기존 e2e 중 관련 spec 만 로컬 · 스토리북 web 의 PickTrip · TripSwitcher 스토리 통과

## 확인 (test · 공통)
- typecheck · lint · 단위 테스트 · 부품 검증(바뀐 층) · gate 통과
- 머지 뒤 ③ 중복 기록이 같은 4건을 다시 올리지 않는지(새 댓글 없음) 확인

## 반영
- PR 마다 본문 맨 앞 짧은 서사 · Refs #572 #570 · 서명 줄 금지
- gate 통과하면 claude-desktop 에 알림 → develop 머지
- 끝나면 #572 에 "4건 공통으로 뺌 · #PR" 댓글 · main 반영 없음

