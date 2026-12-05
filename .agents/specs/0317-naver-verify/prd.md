# PRD: 무엇을 · 왜

## 문제
- 색인은 되어 있으나 검색에 나오지 않아 Bing · 네이버 등록 준비 필요
- 네이버 서치어드바이저 소유 확인 태그를 넣을 자리가 없음

## 목표
- `naver-site-verification` 값을 shared/site.ts 상수 한 곳에 두고, 값이 있을 때만 태그 출력
- 지금 값은 빈 문자열(사용자가 받아 알려 주면 넣음)
- 기존 IndexNow 워크플로를 전체 주소로 한 번 돌려 HTTP 코드 기록
- robots 에서 Yeti · bingbot 이 막히지 않는지 확인

## 비목표
- IndexNow 새로 만들기(작업 0133 · 0144 · 0146 에 이미 있음)
- 보호 파일(robots.ts · sitemap.ts · 워크플로) 수정
- 화면 모양 변경(변경 기록 없음)

## 애매한 곳
- 없음: 값은 사용자 회신 뒤 별도 한 줄 변경

## 완료 기준
- `bash .agents/checks.sh` PASS
- 값이 비면 태그 없음 · 값이 있으면 태그 추가(Bing `msvalidate.01` 은 그대로) 단위 테스트
- 머지 · main 반영 뒤 IndexNow 전체 주소 실행 · HTTP 코드 기록
