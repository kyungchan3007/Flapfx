# PRD: 무엇을 · 왜

## 문제
- geo 점검에서 구조화 자료 · 홈 전용 설명 · 공유 정보 · sitemap 갱신일 등 SEO 기본 항목 부족 확인

## 목표
- 점검 목록 중 화면 변화 없는 1 · 2 · 4 · 5 · 7 을 한 작업으로 처리
- 사이트 이름 · 운영자 JSON-LD(WebSite · Organization)
- 통화 상세 환율 자료 구조화 자료 · 공개 페이지 BreadcrumbList
- 홈 전용 description · og:url · twitter 제목 · 설명
- sitemap 의 /flights · /about lastModified
- 사용자 결정: 1 · 2 · 4 · 5 · 7 묶음 진행

## 비목표
- 어드민(/geo · /log · /how): 사용자 결정, 비공개용이라 제외
- admin.flapfx.com 주소 문제(점검 3) · www · http 넘기기(점검 6, Cloudflare 설정)
- 화면에 보이는 변경

## 애매한 곳
- 구조화 자료 값은 실제 자료에서만, 받지 못한 값은 넣지 않음
- 작업 종류 ①로 보고 새 테스트 · 로컬 e2e 없음

## 완료 기준
- `bash .agents/checks.sh` PASS
- 빌드한 HTML 에 JSON-LD · 홈 전용 description · og:url · twitter 메타 · /flights · /about lastModified 존재
