# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `sitemap.ts`: 공개 페이지 5개 + API 가 준 통화 상세 전부
- `opengraph-image.tsx`: Pretendard 한글
- layout: metadataBase · openGraph(siteName · ko_KR) · twitter
- `not-found.tsx` 검색 제외 · `/design` 검색 제외
- `_headers`: 확장자 없는 미리보기 이미지를 image/png 로
- api.ts: 연결 끊김 · 시간 초과 · 5xx · 429 만 두 번 재시도 · `mustHave` 는 Cloudflare Pages main 빌드에서만 실패

## 파일 계획
- apps/web/src/shared/site.ts
- apps/web/src/shared/api.ts
- apps/web/src/shared/api.test.ts
- apps/web/src/app/sitemap.ts
- apps/web/src/app/opengraph-image.tsx
- apps/web/src/app/not-found.tsx
- apps/web/src/app/layout.tsx
- apps/web/src/app/page.tsx
- apps/web/src/app/currencies/[code]/page.tsx
- apps/web/src/app/design/page.tsx
- apps/web/public/_headers
- .agents/specs/0076-site-meta/**

## 위험
- 운영 빌드 판정이 실제 빌드 경로에서 동작하지 않을 수 있음 (뒤에 작업 0078 에서 확인 · 수정)

## 검증 계획
- api 단위 테스트
- 빌드 결과 파일 확인 · `CF_PAGES=1 CF_PAGES_BRANCH=main` 빌드로 중단 확인
- `bash .agents/checks.sh`

## 계획과 달라진 점
- 기록 없음
