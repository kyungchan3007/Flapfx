# PRD: 무엇을 · 왜

## 문제
- 운영 사이트 유입 수 · 경로를 볼 수단이 없음
- 인스타 · Meta 링크가 붙었지만 성과 측정 불가

## 목표
- 운영 사이트(flapfx.com · www.flapfx.com)에만 GA4 태그(측정 ID G-9B9FLT5S9X · 공개 값) 추가
- 인스타 링크 UTM(utm_source · utm_medium · utm_campaign)으로 유입을 나눠 볼 수 있게 주소 query 보존

## 비목표
- 미리보기 · localhost · 어드민에서 수집
- 동의 배너
- 결과 화면(측정 화면은 어드민 몫)

## 애매한 곳
- 동의 배너는 범위 밖으로 가정: 국내 서비스 · 쿠키 동의 요청 없음

## 완료 기준
- `bash .agents/checks.sh` PASS
- 요구별 테스트: 운영 hostname 에서만 gtag 요청 · 그 밖의 주소는 요청 0개 · 판정은 순수 함수
- 첫 화면 · 자바스크립트 없음에서 모양 변화 없음
- main 반영은 사용자 확인 뒤 · GA4 실시간 보고서 확인은 사용자
