# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 공통 layout 에 WebSite + Organization JSON-LD(이름 "Flapfx" · https://flapfx.com)
- 통화 상세에 기준일 · 출처를 담은 Dataset(또는 WebPage) · 공개 페이지마다 BreadcrumbList
- 홈 description 은 화면 · docs/domain 에 있는 사실만 사용
- sitemap lastModified 는 항공 지수 · 달력 갱신일 자료에서, 없으면 생략
- builder 구현 · test 는 단위 · typecheck · 바꾼 파일 lint · 빌드 HTML 의 JSON-LD 파싱 확인

## 파일 계획
- apps/web/src/app/layout.tsx · apps/web/src/app/page.tsx · apps/web/src/app/{currencies,prices,flights,calc,about}/**
- apps/web/src/shared/** (site · sitemap-entries · 구조화 자료 도우미)
- packages/shared/src/domain/** (값을 가져오는 함수가 필요하면)
- apps/web/src/**/*.test.ts(x) (test · 깨진 것만)
- .agents/specs/0304-seo-basics/** · .agents/orchestration/TASKS.md

## 위험
- 받지 못한 자료로 구조화 자료 값을 채우는 실수: 값 없으면 항목 생략

## 검증 계획
- 단위 · typecheck · 바꾼 파일 lint
- 빌드 HTML 에서 JSON-LD 가 올바른 JSON 인지 확인(새 테스트 아님)
- CI gate PASS

## 계획과 달라진 점
- /about 의 sitemap 갱신일은 넣었다가 제거: 소개 글은 매일 바뀌지 않음
- 깨진 기존 단위 2개(flights-page canonical · role-boundary 공용 폴더 허용 목록) 맞춤
