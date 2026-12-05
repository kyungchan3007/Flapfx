# 0462 접근성 2차 PR 3: 홈 탑승권 빈 구역 · 통화 검색 연결 (Quick)

작업 의도: [prd.md](prd.md) · [sdd.md](sdd.md) · Refs #551 · 앞: 0460(#589) · 0461(#590) · 접근성 2차 마지막

## 고칠 것
- `apps/web/src/features/home/hero/hero-passes.tsx`: 탑승권 4장이 `article` 인데 안이 모두 `aria-hidden` → 빈 article 4개 · 읽을 내용 없는 장은 `div` (또는 aria-hidden) · 고른 장 링크가 있으면 그것만 읽힘 · 클래스 · testid · 화면 그대로 · 3줄 주석을 실제 동작에 맞춤
- `apps/web/src/features/currencies/search/currency-search.tsx`: `aria-controls` 가 열렸을 때만 붙음(28행) → 목록 id 를 늘 `aria-controls` 로 · 목록이 닫혀도 id 유지 (listbox 요소가 닫히면 사라지는지 확인 · 사라지면 빈 listbox 유지 또는 id 가 가리킬 요소 유지)

## 파일 계획
- apps/web/src/features/home/hero/**
- apps/web/src/features/currencies/search/**
- apps/web/e2e/**
- .agents/e2e-map.json
- .changeset/*.md
- .agents/specs/0462-a11y-empty-region/**
- .agents/orchestration/TASKS.md

## 확인 (test)
- hero-passes 접근성 트리에 빈 article 없음 · 고른 장 링크 읽힘(있다면)
- combobox 의 aria-controls 가 열림 · 닫힘 모두 실제 listbox id 를 가리킴
- 높이 · 위치 변화 없음

## 확인 기록 (test · c654f37d)
- 구현 전 새 e2e 4건 FAIL → 구현 뒤 currency-search · home-pick 56/56
- 구현 전후 요소 위치 1280 · 768 · 390 차이 0
- 범위 밖 spec(currency-redesign · currency-fixes · currency-chips · a11y-first)은 CI · e2e 의 통화 검색 조회는 role 방식이라 숨긴 목록 영향 없음(코드 확인)
