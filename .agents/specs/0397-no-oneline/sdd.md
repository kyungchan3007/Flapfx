# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- country-header.tsx 의 상자 제거 · CountryView 에서 한 줄 답 값을 빼 클라이언트로 넘기지 않음
- 다른 곳에서 쓰는 함수는 남기고, 쓰지 않게 된 함수 · 테스트만 정리

## 파일 계획
- builder: apps/web/src/features/prices/country/{country-header.tsx,country-view.ts,…} · 쓰는 곳 (side-view.ts 등)
- test: country-view.test.ts · apps/web/e2e/country-summary.spec.ts · 한 줄 답을 보던 나라 물가 spec
- .agents/specs/0397-no-oneline/** · .agents/orchestration/TASKS.md

## 위험
- 상자만 지우고 값이 RSC 데이터에 남는 경우
- 같은 함수를 쓰는 description 메타 · FAQ 가 함께 깨질 가능성

## 검증 계획
- e2e: 세 나라 화면 · HTML 에 해당 글자 없음 · 네 폭에서 겹침 · 빈 공간 확인
- 단위: country-view 결과에 한 줄 답 값 없음

## 계획과 달라진 점
- oneLineAnswer 함수는 유지: description 메타 · 나라 FAQ · 환전 카드 문장이 서버에서 사용
- 여행 물가 목록 사이드 시트(country-side.tsx · side-view.ts)의 한 줄 답도 함께 제거
- 첫 구현에서 값이 RSC 데이터에 남아 HTML 검사로 발견 · 데이터 전달까지 제거
