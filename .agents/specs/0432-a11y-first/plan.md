# 계획

## 무엇을 · 왜
- 이슈 #551 접근성 1차. develop 미리보기 axe 점검의 color-contrast · link-name · region 위반 수정. 바닥 환율 띠는 사용자 결정으로 제외.
- 작업 종류: 보이는 값(색 · 투명도) + 숫자 · 동작 · 문구(링크 이름 · 구역). 새 테스트는 ③ 요구마다(#348).
- 시안 · 값: `.tmp/a11y-1st/board-1-card.png` · `board-4-route.png` · `fix.css`(값 그대로).

## 나누기 (파일이 겹치지 않아 같이 진행 · test 는 지금 develop 에서 실패 먼저 확인)
- builder:
  1. `packages/ui/src/tokens.css`: `--hav-pass-muted` `#8a92b3` → `#646d93` · `--hav-pass-mine` `#c48a00` → `#946700`
  2. `apps/web/src/features/prices/route/price-route.tsx`: 나라 이름표 묶음 `opacity-45` → `opacity-80` · 지난 나라 `opacity-70` → `opacity-90` (줄기 · 끌어낸 선 opacity-45 는 그대로)
  3. `apps/web/src/features/home/destinations/destination-table.tsx`: 줄 링크에 끝 상태 값으로 `aria-label`(도시 · 통화 · 금액 rateText · 신호 글 pinText 없으면 note · 값 없으면 그 부분 생략). 글 만드는 로직은 tsx 밖(같은 기능 폴더의 함수 · 훅)으로. 화면 · 모션 변화 없음
  4. `apps/web/src/features/currencies/browse/browse-layout.tsx`: `currency-jump` div → `<nav aria-label="통화 고르기">` (클래스 · testid 그대로 · main#main 그대로)
- test:
  - `packages/ui/src/lib/color/contrast.test.ts`: 두 토큰 흰 바탕 4.5 이상
  - 링크 이름: 접힌 상태에서도 줄 링크 접근 이름이 비지 않음 (aria-label 글 만드는 함수 단위 테스트 또는 바꾼 e2e · 값 없을 때 생략 포함)
  - 구역: 통화 페이지 검색 · 칩이 navigation "통화 고르기" 안 (기존 통화 e2e 에 더함)
  - 물가 노선 투명도는 새 테스트 없음
  - builder 푸시 뒤: 로컬은 새로 쓰거나 고친 테스트만 · 높이 · 위치 변화 없음 확인(390 · 1280 홈 · 통화 · 물가 노선) · checks.sh

## 애매한 곳
- 머지: 작업서는 "gate 통과 즉시 develop 머지". 이번 세션 지시대로 lead 는 "머지해" 뒤에만 머지. (확인됨: 사용자 세션 지시)
- 완료 기준의 develop 미리보기 axe 재측정은 develop 머지 뒤 미리보기에서. PR 단계는 gate 통과까지. (추정)

## 파일 계획
- packages/ui/src/tokens.css · packages/ui/src/lib/color/contrast.test.ts
- apps/web/src/features/prices/route/price-route.tsx
- apps/web/src/features/home/destinations/** (destination-table.tsx · 링크 이름 함수 · 그 테스트)
- apps/web/src/features/currencies/browse/browse-layout.tsx
- apps/web/e2e/ 의 통화 · 홈 spec (구역 · 링크 이름 확인을 더할 때) · test 가 새로 쓴 apps/web/e2e/a11y-first.spec.ts
- .agents/e2e-map.json (새 spec 연결 한 줄 · team.md 규칙)
- .agents/specs/0432-a11y-first/** · .agents/orchestration/TASKS.md

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 CI gate)
- [ ] 높이 · 위치 변화 없음
- [ ] develop 머지 뒤 미리보기 axe: color-contrast · link-name · region 위반 0 (환율 띠 · 카드 넘어가는 중 흐려지는 순간 제외)

## 허점
- 높이 · 위치 전후 측정 생략: 바뀐 것이 색 값 · 투명도 · aria-label · div → nav(둘 다 block · Tailwind 기본 스타일 없음)라 배치를 바꾸는 구조가 아님. 색 두 개는 작업서 쪽에서 320~1600 높이 변화 없음 확인됨. (lead 판단 · 12-02)
