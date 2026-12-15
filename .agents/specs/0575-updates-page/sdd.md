# SDD: 어떻게

> 요구사항: [prd.md](prd.md) · 시안: 메인 폴더 .tmp/mock-updates/page-mock-1440.png · page-mock-390.png (제목 아래 안내 · 페이지 아래 푸터는 빼고 봄)

## 접근
- 푸터 링크: 운영 사이트 공통 부품 하나(UpdatesLink)를 만들어 각 페이지 PageFooter 안 출처 줄 뒤에 둠 (2곳 이상 → 공통)
  - 지금 줄과 가운뎃점 없이 간격으로 떨어뜨림 · 좁은 폭에서는 줄바꿈 허용
  - 링크는 기존 TextLink 모양 · 누름 영역 44px
- /updates
  - 데이터: features/updates/updates.ts 에 날짜별 묶음 상수 (날짜 · [{ kind, text }]) · kind 는 "새 페이지" | "새 기능" | "개선" | "수정"
  - 꼬리표 색 · 정렬 같은 판단은 같은 폴더 .ts 함수 (tsx 에 로직 없음)
  - 화면: features/updates/updates-page.tsx · Title as h1 size page · 날짜 칸 + 내용 칸 grid (sm 이상 두 칸 · 미만 한 칸) · 꼬리표 칸 폭 고정으로 문장 시작 맞춤 · 날짜 묶음 사이 border-line
  - 라우트: app/updates/page.tsx (pageMeta · breadcrumbLd · PageFooter 없음)
- 사이트맵: shared/site.ts PUBLIC_PAGES 에 "/updates"
- 소개: about-page.tsx 푸터 문구를 링크만으로
- 변경 기록: .changeset/0575-updates-page.md ("@hav/web": minor)

## 파일 계획
<!-- builder: 새 화면 · 링크 · 사이트맵 · 변경 기록 / test: 단위 · 스토리 · e2e 목록 -->
- apps/web/src/shared/footer/updates-link.tsx
- apps/web/src/features/updates/**
- apps/web/src/app/updates/page.tsx
- apps/web/src/shared/site.ts
- apps/web/src/features/home/home-footer.tsx
- apps/web/src/features/flights/flights-page.tsx
- apps/web/src/features/prices/price-page.tsx
- apps/web/src/features/prices/country/country-page.tsx
- apps/web/src/features/currencies/browse/browse-layout.tsx
- apps/web/src/features/budget/budget-page.tsx
- apps/web/src/features/import-calc/calc-page.tsx
- apps/web/src/features/about/about-page.tsx
- apps/web/src/app/error.tsx
- apps/web/src/app/not-found.tsx
- .changeset/0575-updates-page.md
- apps/web/src/checks/no-photos.test.ts
- storybook/web/stories/**
- apps/web/e2e/resp-audit.spec.ts
- .agents/e2e-map.json
- .agents/scripts/harness.test.mjs (보호 파일 · web shared 부품 수 13 → 14 · 사용자 승인 12-15)
- .agents/specs/0575-updates-page/**

## 계획 밖 변경 이유
- apps/web/src/checks/role-boundary.test.ts — 앱 공통(src/shared) 허용 목록에 새 footer/updates-link.tsx 한 줄 (test 커밋 77af1051)
- 링크 주소 · 이름 원본은 shared/footer/updates-link.tsx · features/updates/updates-view.ts 가 다시 내보냄 (shared 는 기능 폴더를 가져올 수 없음)

## 위험
- 푸터 줄바꿈으로 페이지 아래 높이가 늘어 기존 높이 · 위치 테스트가 깨질 수 있음 → 깨진 기능 테스트는 test 가 같은 PR 에서 고침
- 맨 위로 버튼(오른쪽 아래 고정)과 링크 겹침 → 푸터 오른쪽 여백 확인
- 페이지마다 푸터 너비(max-w-page · max-w-6xl)가 달라 링크 자리가 달라 보임 → 각 페이지 출처 줄 바로 뒤로 통일
- 목록 글을 지어내지 않음 → 인계서 목록 그대로 · 단위 테스트로 개수 · 순서 확인

## 검증 계획
- 작업 종류: 숫자 · 동작 (새 페이지 · 새 링크 · 사용자 조건 "가운뎃점으로 잇지 않음 · 겹치지 않음 · 푸터 없음 · 문장 시작 같음") → 요구마다 기능 테스트 새로
- 테스트 위치:
  - 단위: 목록 데이터(최근이 위 · 꼬리표 종류 · 개수) · 꼬리표 색 판단 · 사이트맵에 /updates
  - 스토리북 스토리(폭별): /updates 배치(데스크톱 두 칸 · 휴대폰 한 칸) · 문장 시작 위치 같음 · 푸터 없음 · 대비 · 푸터 링크(이름 · 가운뎃점 없음 · 맨 위로 버튼과 안 겹침)
  - e2e: 새 페이지 → resp-audit 270 · 390 넘침 목록 한 줄 + e2e-map 한 줄만 (네 경우 중 "새 페이지")
  - 따로 만든 Playwright 스크립트 쓰지 않음
- 로컬: 새로 쓰거나 고친 테스트 · 스토리 · spec 만 · 나머지 CI gate

## 허점
- 파일 계획을 한 줄에 여러 경로 · 앞부분을 줄인 경로로 적어 게이트가 21개를 계획 밖으로 잡음 → 한 줄에 전체 경로 하나로 고침
- 새 shared 부품은 스토리 하나가 필요하고 하네스(보호 파일 .agents/scripts/harness.test.mjs)가 web shared 부품 수를 13 으로 고정해 둠 → 계획 때 놓침
