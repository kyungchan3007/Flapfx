# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- test 가 admin-e2e.yml 을 이 브랜치에서 직접 돌려 리눅스 글꼴 폭 측정(임시 측정 spec 은 끝나면 삭제)
- 원인: CI 리눅스에 한글 글꼴 · Arial 이 없어 로딩 전 한글은 빈 네모 · 라틴은 DejaVu Sans
  - 대체 폭을 맞춘 뒤에도 Plex 라틴 조각이 먼저 도착해 한글 빈 네모 폭이 바뀌는 짧은 과도
- 고침
  - 라틴 대체 면에 Liberation Sans 별칭 추가
  - 한글 빈 네모용 면(DejaVu Sans · 한글 unicode-range)을 글꼴 목록 맨 앞에 둠
  - 맥 값 · 배치 · 최종 모양 · 허용 오차 그대로

## 파일 계획
- apps/admin/src/app/globals.css (대체 글꼴 면)
- apps/admin/e2e/** (측정 · 필요하면 검사)
- .agents/specs/0411-nav-font/** · .agents/orchestration/TASKS.md

## 위험
- 실제 한글 글꼴(Noto 등)이 있는 리눅스 기기 값은 CI 에서 잴 수 없어 추정
- 어드민 e2e 가 main PR 에서 빠져(0409) develop PR gate 로는 확인 불가

## 검증 계획
- 이 브랜치에서 어드민 e2e 워크플로 실행 · company-nav 전체 통과
- 맥에서 상단 띠 320 · 390 · 820 × 회사 · owner 를 develop 과 비교

## 계획과 달라진 점
- 기록 없음
