# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 예약 실행이 지연되어 workflow_dispatch 로 손 실행 · 모든 단계 성공 확인
- 운영 D1 에 task_snags · fx_rates_currency_date 색인 확인
- 보호 파일인 한 번짜리 예약 삭제 (작업 0080 계획에서 끝나면 지우기로 정함)
- `outage.ts` 의 값을 null 로

## 파일 계획
- .github/workflows/recover-2026-10-30.yml
- apps/web/src/shared/outage.ts
- .agents/specs/0080-outage-notice/plan.md
- .agents/specs/0082-outage-cleanup/**

## 위험
- GitHub 예약(cron) 지연: 시각이 중요한 일을 예약 하나에만 맡기지 않음

## 검증 계획
- 운영 API · 사이트 5곳 확인
- `ALLOW_PROTECTED=1 bash .agents/checks.sh`

## 계획과 달라진 점
- 작업 번호 0081 이 커밋 메시지와 겹쳐 0082 로 변경
