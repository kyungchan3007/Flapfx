# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- geo-report.tsx 에서 GeoPages 를 둘째 줄 오른쪽 칸에서 빼 geo-grid 안 GeoBotPages 위로 옮김(전체 → 봇별 순서).
- 파일 맨 위 순서 주석도 새 순서로.
- 어드민 화면이라 .changeset 없음.

## 파일 계획
- apps/admin/src/features/geo/report/geo-report.tsx
- .agents/specs/0378-geo-layout/** · .agents/orchestration/TASKS.md

## 위험
- 기존 geo-bot-pages e2e 의 폭 비교(geo-pages · geo-grid)가 새 배치에서 깨질 수 있음.

## 검증 계획
- 로컬 빌드 + 가짜 자료로 1440 · 1024 · 375 순서 · 간격 · 가로 넘침 확인.
- bash .agents/checks.sh PASS · 바꾼 spec 이 없으면 로컬 e2e 없음.

## 계획과 달라진 점
- geo-grid 에 adm-col 을 더해 옮긴 패널 사이 간격 20px(같은 파일).
- 어드민 미리보기를 팀이 열 수 없어 운영 자료 높이로 빈 공간이 줄었는지는 재지 못함.
