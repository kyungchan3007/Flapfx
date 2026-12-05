# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- apps/web package.json 의 build 끝에 검사 스크립트 연결(turbo.json 은 보호 파일이라 제외)
- 기준은 빌드가 실제로 받은 값(응답 캐시 · 결과 HTML) · 검사 때 새로 받아 덮지 않음
- 실패 조건: 환율 받기 실패 · 통화 0개 · 빌드 기준일이 검사 시점 API 기준일보다 오래됨(API 날짜끼리 비교)
- 운영(main) 빌드만 0 아닌 코드로 끝냄 · 미리보기 · 로컬 · CI 는 경고만
- 판정은 순수 함수로 떼어 단위 테스트
- 다시 빌드는 기존 경로(새 환율 저장 시 빌드 후크 · 보충 수집) 활용

## 파일 계획
- builder: apps/web/scripts/check-build-data.* · (판정 lib 위치는 builder 판단 · apps/web/scripts 안) · apps/web/package.json(build 끝에 검사) · docs/data-health.md(막힌 날 확인 · 알림 설정 · 워크플로 초안)
- test: 판정 lib 단위 테스트(정상 · 환율 받기 실패 · 통화 0개 · 기준일 오래됨 · 주말 직전 영업일 통과 · 미리보기는 경고만)
- .agents/specs/0388-build-guard/** · .agents/orchestration/TASKS.md

## 위험
- 검사가 잘못 막으면 운영 갱신이 하루 멈춤
- 검사할 기록이 비면 경고만으로 통과해 검사가 빠진 채 배포될 수 있음

## 검증 계획
- 판정 lib 단위 테스트 여섯 경우
- CI gate 빌드에서 경고만 나오고 통과하는지 확인

## 계획과 달라진 점
- 빌드 시작 때 .next/cache/fetch-cache 를 지우는 단계 추가(계획 밖): 옛 응답 캐시 때문에 어제 환율로 빌드되는 문제를 로컬에서 재현
- 실패 알림 · 05:30 UTC 다시 빌드는 docs 초안만 · Cloudflare 빌드 실패 알림 설정은 사용자 몫
- 운영 빌드에서 검사 기록이 없으면 '주의' 한 줄 출력
