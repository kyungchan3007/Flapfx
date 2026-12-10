# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- apps/web/src/shared/nav/nav-links.ts: 배열에 `{ href: "/budget", label: "예산 여행지", current: page === "budget" }` 를 "여행 물가" 뒤에 · 주석의 "budget 은 메뉴에 없음" 지움
- 넓은 화면 · 휴대폰 메뉴는 같은 navLinks 를 씀 → 한 곳만 바꿈
- 넓은 화면에서 여섯 항목이 한 줄에 안 들어가는 폭이 있으면 글자 간격 · 메뉴가 바뀌는 폭을 조정 (그때 파일 · 이유를 여기 적음)

- 사이트맵: apps/web/src/app/sitemap.ts 갱신일 표에 "/budget": 항공권 fetchedOn (/flights 와 같은 값)
- AI 방문: apps/web/src/shared/seo/geo-visit.ts 경로 목록에 "/budget"

## 파일 계획
- builder: apps/web/src/shared/nav/nav-links.ts · apps/web/src/app/sitemap.ts · apps/web/src/shared/seo/geo-visit.ts · .changeset (@hav/web patch)
- test: apps/web/src/checks/redesign-foundation.test.ts (메뉴 순서 여섯) · 사이트맵 갱신일 · geo-visit 경로 테스트 · 메뉴 넘침 · 한 줄 확인(기존 스토리 · resp-audit) · 고칠 spec 이 있으면 맞춤
- lead: .agents/specs/0539-nav-budget/**

## 계획 밖 변경 이유
- packages/ui/src/components/layout/nav-bar.tsx: 여섯 항목이 640 폭에서 넘침(test 확인 · '직구 계산' 오른쪽 674px) → 640~767 폭만 로고 간격 · 링크 좌우 여백을 줄임 · 768 이상 · 높이 그대로 · 어드민은 NavBar 를 쓰지 않아(AdminShell) 영향 없음 (test 확인) · .changeset @hav/ui patch (등급 사용자 확인)
- apps/web/src/checks/flights-page.test.ts: 메뉴 개수 5 고정 → 여섯 (test 가 고침)

## 위험
- 넓은 화면 메뉴가 여섯 항목으로 늘어 어느 폭에서 줄바꿈 · 넘침 → test 가 270 ~ 1600 폭 검사
- 메뉴 이름 · 개수를 고정한 e2e 가 있으면 실패 → test 가 맞춤

## 검증 계획
- CI gate (nav 를 쓰는 화면이라 고른 spec 넓게 돎)
