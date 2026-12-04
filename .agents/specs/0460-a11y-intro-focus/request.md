# 요청 원문 (0460 · 접근성 2차 PR 1 인트로 초점 · 0461 · 0462 와 같은 작업서)

> 출처: claude-desktop 작업서 그대로 (큐 qitem-20261204031109-e045dd0f238fe283 · .tmp/a11y-2nd/task.md · 12-04 03:11Z)

## 작업서 (작업 0460 · 0461 · 0462): 접근성 2차 · 손 점검 수정 (PR 3개 · 차례로)

## 요청 원문
"해 · 넘겨" (12-03 · 12-04 다시)
(앞선 지시: "머지 끝나면 2차 손 점검 시작해줘" · "접근성 부터 작업을 완료해야해")

## 루프
Quick × 3 · 화면 · 모션 변화 없음(시안 불필요) · 계약 변경 없음 · 보호 파일 없음
- 선행 패치 끝남 · 바로 시작 가능
- 다음 작업 번호는 0460부터 (develop 마지막 0459) · `npm run spec:new` 로 번호 받기
- 이전 큐 항목(qitem-…87b80f)은 이 작업서로 대체
- 한 번에 PR 하나 · 각 PR gate 통과 즉시 develop 머지 뒤 다음 PR

## 배경
- 이슈 #551 · 2차 손 점검 결과 댓글 (12-03)
- 점검 스크립트: `.tmp/a11y-2nd/keys.mjs` · `intro.mjs` · `widgets.mjs` · `live.mjs` (develop 미리보기 · 설치된 크롬)

## PR 1: 홈 인트로 초점 가두기 (`apps/web/src/features/intro/intro.tsx`)
- 문제: `role="dialog"` · `aria-modal="true"` 인데 넓은 화면에서 마지막 칩(미국뉴욕) 다음 Tab 이 body → 가려진 본문(본문 바로가기 · 메뉴 · hero 검색)으로 이동 · 뒤 화면 `inert` 아님 · Esc 로 닫히지 않음
- 고침
  - 인트로가 열린 동안 Tab · Shift+Tab 이 인트로 안에서만 돎 (건너뛰기 ↔ 검색 ↔ 출발 ↔ 칩)
  - 인트로가 열린 동안 뒤 화면(header · main · footer 등)에 `inert` · 닫히면 해제
  - Esc = 건너뛰기와 같은 동작
  - 닫힌 뒤 초점은 본문 시작(`main#main` 또는 hero 검색)으로 · 화면 · 모션은 그대로
- 확인: 열린 동안 Tab 20번 모두 인트로 안 · Esc 로 닫힘 · 닫힌 뒤 초점 위치 (e2e 한 개 · 기존 intro spec 에 더하거나 새로)

## PR 2: 계산기 오류 연결 · 결과 알림 요약 (`apps/web/src/features/import-calc/calculator/calc-form.tsx` · `calc-result.tsx`)
- 문제 1: "물건 값은 0 이상의 숫자만 됩니다" 오류가 결과 카드에만 나옴 · 입력칸(`#price` · `#shipping` · `#duty`)에 `aria-invalid` · `aria-describedby` 없음
- 문제 2: `calc-result` 전체가 `aria-live="polite"` · 입력할 때마다 결과 표 전체(용어 · 값 8줄)를 읽음
- 고침
  - 잘못된 값이면 그 입력칸에 `aria-invalid="true"` + 오류 글 id 를 `aria-describedby` 로 연결
  - `calc-result` 의 `aria-live` 를 빼고, 요약 한 줄(예: "모두 합쳐 예상 n원" 또는 "면세 한도 안 · 세금 없음" · 오류면 오류 글)만 담는 숨은 알림 영역(`sr-only` · `aria-live="polite"` · `aria-atomic="true"`)을 따로 둠 · 값이 없으면 숫자 지어내지 않음
  - 보이는 화면 · 카드 높이 그대로
- 확인: 잘못된 값 → `aria-invalid` · 설명 연결 · 알림 영역 글이 한 줄 (단위 또는 e2e)

## PR 3: 홈 탑승권 빈 구역 · 검색 연결 (`apps/web/src/features/home/hero/hero-passes.tsx` · `apps/web/src/features/currencies/search/currency-search.tsx`)
- 문제 1: 탑승권 4장이 `article` 인데 안이 모두 `aria-hidden` → 낭독기에 빈 article 4개 (고른 장의 링크만 읽힌다는 주석과 다름 · 실제 트리에 링크도 없음)
  - 고침: 읽을 내용 없는 장은 `article` 대신 `div` (또는 `aria-hidden`) · 고른 장 링크가 있으면 그것만 읽힘 · 클래스 · testid · 화면 그대로
- 문제 2: 통화 검색 `role="combobox"` 에 `aria-controls` 없음
  - 고침: 목록(listbox) id 를 `aria-controls` 로 · 목록이 닫혀도 id 유지
- 확인: hero-passes 트리에 빈 article 없음 · combobox 의 aria-controls 가 listbox 를 가리킴

## 공통 확인 (test)
- 로컬은 새로 쓰거나 고친 테스트 파일만 · 새 테스트는 요구마다(#348 ③)
- 높이 · 위치 변화 없음 (화면 변화 없는 작업)

## 참고 (12-03 · 12-04 바뀐 것)
- 12-04 운영 v1.8.0 반영 뒤 기준 · 홈 hero 는 12월 동남아 캐러셀(#559) · 인트로 · 탑승권 파일 위치가 바뀌었으면 현재 develop 기준으로 찾을 것
- husky 커밋 · 푸시 검사 있음(worktree 는 npm ci)
- main 푸시 gate 는 이제 머지한 PR 의 harness-approved 라벨을 따름 (0434 · 0435) · 이 작업은 보호 파일 없음이라 라벨 불필요

## 반영
- PR 제목 "작업 NNNN: 접근성 2차 홈 인트로 초점" · "작업 NNNN: 접근성 2차 계산기 알림" · "작업 NNNN: 접근성 2차 빈 구역 · 검색 연결"
- 본문 맨 앞 짧은 서사(MVP 때 자동 점검만 하고 키보드 · 낭독기 손 점검은 못 함 · 이제 넣음) · 아래 짧은 명사형 불릿 · 서명 줄 금지 · 이슈 #551 연결 · 라벨 accessibility
- PR 마다 gate 통과 뒤 claude-desktop 에 알림 (claude-desktop 이 develop 머지)

