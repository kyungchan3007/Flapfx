# SDD — 어떻게

> 요구사항: [prd.md](prd.md) · 시안: /Users/chan/Documents/develop/harness-auto-web/.tmp/mockup-errors/index.html (확정 Version 4)

## 접근
- **안내판 공통 부품** `packages/ui/src/components/feedback/flap-board.tsx` (+ css): 글자 배열을 받아 칸을 그림. 남색 판 · 칸 · 가운데 이음선 · 햇빛 노랑 글자. 색은 tokens.css 에 토큰 추가(`--hav-board-*`). 칸은 처음 한 번만 넘어감(CSS 애니메이션 · 칸마다 지연) · `prefers-reduced-motion` 이면 애니메이션 없음 · `aria-hidden`. 칸 크기는 고정이라 넘어가는 동안 높이 변화 없음. 훅 없음(서버에서 그려도 됨).
- **1번** `apps/web/src/app/not-found.tsx`: Eyebrow "404" 자리에 FlapBoard ["4","0","4"]. 나머지 그대로.
- **3번** `apps/web/src/app/error.tsx` ('use client' · Next 16 규칙은 node_modules/next/dist/docs 확인): SiteNav · FlapBoard ["오","류"] · 제목 "네트워크가 정상적이지 않습니다" · 설명 "다시 불러오거나 아래 메뉴에서 다른 화면을 이용해 주십시오." · 버튼 "다시 불러오기"(window.location.reload) · 링크 다섯 · PageFooter. 링크 목록은 not-found 와 공통(`apps/web/src/shared/errors/` 같은 곳에 LINKS · 글). `global-error.tsx` 는 html/body 를 스스로 그리고 같은 글 · 버튼만. tsx 에 로직 넣지 않음(코드 구조 기준).
- **4번** DataEmpty 에 `kind?: "missing" | "pending"` 추가(기본은 지금 모양 · 점 없음 = 추가만). kind 가 있으면 제목 앞에 점(받지 못함 빨강 · 준비 중 노랑). 화면별:
  - prices/price-page.tsx: EmptyState + reason → DataEmpty(kind missing) · 이유 빼기.
  - flights/flights-page.tsx: 실패면 DataEmpty("국제항공료 지수를 아직 받지 못했습니다" · 받으면 표시될 것 한 줄 · 그동안 볼 수 있는 것). 발표 전이면 "준비 중" 유지.
  - currencies/detail/currency-detail.tsx: "(…reason)" 두 곳 이유 빼기.
  - import-calc · customs · 그 밖에 `.reason` 을 화면 글에 넣는 곳: 이유 빼기 · 실패/준비 중 구분. 기술 이유는 빌드 로그(console)에만.
- **6번** `apps/admin/src/app/not-found.tsx`: FlapBoard ["4","0","4"] · 같은 제목 · 설명 · 링크 "어드민 처음으로 ›"(href "/") · metadata robots noindex.
- **문서** docs/architecture.md 에 "오류와 사용자 화면" 절: 원문 표 · 401 · 관리 경로 404 한 줄 · 준비 중/받지 못함 구분 · 기술 이유는 로그에만.

## 대안 · 트레이드오프
- 안내판을 apps/web 에 두고 어드민이 복사: 두 곳이 어긋남 → packages/ui 공통으로.
- 점검 화면(maintenance/index.html)도 공통 부품으로 바꾸기: 원문이 2번 그대로라 하지 않음.

## 파일 계획
- packages/ui/src/components/feedback/** (flap-board 새 부품 · data-empty kind)
- packages/ui/src/tokens.css (안내판 · 점 토큰)
- packages/ui/package.json (exports 가 경로별이면 새 부품 항목) — 보호 파일 아님 확인 필요
- apps/web/src/app/{not-found.tsx,error.tsx,global-error.tsx}
- apps/web/src/shared/errors/**
- apps/web/src/features/{prices,flights,currencies,import-calc}/** (reason 노출 · DataEmpty)
- apps/admin/src/app/not-found.tsx
- docs/architecture.md
- apps/web/e2e/** · apps/admin/e2e/** · .agents/e2e-map.json (test)
- .agents/specs/0407-error-screens/** · .agents/orchestration/TASKS.md (lead)

## 계획 밖 변경 이유
- apps/web/src/checks/role-boundary.test.ts: 새 폴더 shared/errors 4파일을 구조 검사 허용 목록에 더함(test)
- apps/web/src/app/{flights,prices}/page.tsx · features/*/load.ts · *-copy.ts: 실패 여부 전달 · 문구 파일 분리(builder)

## 위험
- error.tsx 는 client 부품이라 SiteNav 가 server 전용이면 못 씀 → 확인 후 필요하면 error 안에서 쓸 수 있는 형태로.
- reason 을 빼며 기존 e2e 가 그 글을 기대하면 실패 → test 가 같이 고침(완화가 아니라 원문 요구 반영).
- DataEmpty 기본 모양이 바뀌면 /calc · 통화 상세 화면이 바뀜 → kind 없으면 지금과 똑같아야 함.

## 검증 계획
- builder: typecheck · 바꾼 파일 lint · 푸시.
- test: 단위(DataEmpty kind · FlapBoard) · e2e 1 · 3 · 4 · 6(prd 완료 기준) · 새 spec 은 e2e-map 등록 · 로컬은 새로 쓰거나 고친 spec 만 · 게이트.

## 계획과 달라진 점
- 새 안내판 이름을 FlapBoard 에서 ErrorBoard 로: 기존 @hav/ui/data/flap-board 와 이름이 겹쳐 헷갈림
- import-calc · customs 는 화면 글에 이유를 넣는 곳이 없어 손대지 않음
