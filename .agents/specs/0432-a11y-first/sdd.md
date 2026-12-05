# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- builder
  - tokens.css: `--hav-pass-muted` #8a92b3 → #646d93 · `--hav-pass-mine` #c48a00 → #946700
  - price-route.tsx: 이름표 묶음 opacity-45 → 80 · 지난 나라 70 → 90 · 줄기 · 끌어낸 선은 그대로
  - destination-table.tsx: 줄 링크 aria-label (도시 · 통화 · 금액 · 신호 글) · 글 만드는 로직은 tsx 밖 함수로
  - browse-layout.tsx: currency-jump div → `<nav aria-label="통화 고르기">` · 클래스 · testid 유지
- test: 실패 먼저 확인 뒤 대비 · 링크 이름 · 구역 테스트 · 투명도는 새 테스트 없음

## 파일 계획
- packages/ui/src/tokens.css · packages/ui/src/lib/color/contrast.test.ts
- apps/web/src/features/prices/route/price-route.tsx
- apps/web/src/features/home/destinations/** (destination-table.tsx · 링크 이름 함수 · 그 테스트)
- apps/web/src/features/currencies/browse/browse-layout.tsx
- apps/web/e2e/ 의 통화 · 홈 spec · 새 apps/web/e2e/a11y-first.spec.ts
- .agents/e2e-map.json (새 spec 연결 한 줄)
- .agents/specs/0432-a11y-first/** · .agents/orchestration/TASKS.md

## 위험
- 토큰 색 변경이 다른 쓰는 곳에도 퍼짐
- div → nav 변경으로 배치가 바뀔 가능성

## 검증 계획
- 단위: 두 토큰 흰 바탕 4.5 이상 · 링크 이름 함수(값 없을 때 생략 포함)
- e2e: 통화 페이지 검색 · 칩이 navigation "통화 고르기" 안 · 접힌 상태 링크 이름
- 로컬은 새로 쓰거나 고친 테스트만 · PR CI gate · 머지 뒤 미리보기 axe

## 계획과 달라진 점
- 높이 · 위치 전후 측정 생략: 색 · 투명도 · aria-label · block 요소 교체라 배치를 바꾸지 않음 (lead 판단 12-02 · 색 두 개는 시안 단계에서 320~1600 높이 변화 없음 확인)
