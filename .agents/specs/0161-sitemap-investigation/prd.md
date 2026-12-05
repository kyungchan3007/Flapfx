# PRD: 무엇을 · 왜

## 문제
- Search Console 에서 sitemap.xml 이 계속 "가져올 수 없음" · 발견 페이지 0개 · 색인은 홈 1개뿐 (#157)
- sitemap.xml 에는 `<loc>` 29개 존재

## 목표
- 사용자 요청: geo 담당에게 일을 하나 맡김
- geo 가 다섯 항목 조사: sitemap.xml 응답(상태 · Content-Type · 리디렉션 · 크기) · Googlebot 사용자 에이전트 응답 · robots.txt Sitemap 줄 · sitemap 형식과 29개 주소 상태 · `_headers` · `_routes.json` · `sitemap.ts` 설정
- 원인 후보마다 근거(명령 · 응답 · 파일:줄) · 못 본 것은 "확인 못 함"
- lead 가 보고를 검토해 #157 에 댓글 정리 · 수정 필요 시 다음 작업 계획 보고

## 비목표
- 코드 · 설정 수정 (수정 제안만)
- Search Console 계정 작업(사이트맵 다시 제출 · 색인 요청)
- 빌드 실행 (D1 하루 읽기 한도)

## 애매한 곳
- 계정 작업은 사람 승인 뒤에만 (요청 범위로 확인)
- 운영 사이트 요청에는 Tripfx-Verify 헤더를 붙여 방문 통계에서 제외 (요청 범위로 확인)

## 완료 기준
- bash .agents/checks.sh PASS
- geo 보고에 다섯 항목 각각의 결과 또는 "확인 못 함"
- #157 에 lead 정리 댓글
- 수정 필요 여부를 사용자에게 보고 (결과: 수정 필요 없음)
