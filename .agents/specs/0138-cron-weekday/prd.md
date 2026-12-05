# PRD: 무엇을 · 왜

## 문제
- 매주 금요일 12:00 · 13:30 · 15:00 환율 예약이 실행되지 않음 (10-30 · 11-06 누락 모두 금요일)
- Cloudflare 는 요일 숫자를 1=일요일로 셈 · `0 3 * * 1-5` 가 대시보드에 "Sunday through Thursday" 로 표시
- 배포 시각 확인 스크립트가 일반 cron 규칙(1=월요일)으로 계산해 테스트가 놓침

## 목표
- 사용자 요청: 원인 조사 뒤 수정 승인
- Worker 예약 요일 `1-5` → `MON-FRI`
- 확인 스크립트를 Cloudflare 규칙(SUN-SAT · 1=일요일)으로 맞추고 숫자 요일 사용을 테스트로 금지

## 비목표
- GitHub Actions 예약 `1-5` 변경 (일반 cron 규칙이라 그대로)

## 애매한 곳
- 보호 파일 `apps/api/wrangler.jsonc` 수정: 사용자 승인
- 예약 실행 때 `controller.cron` 에 설정 글자가 그대로 들어옴 (가정 · 배포 뒤 확인)

## 완료 기준
- bash .agents/checks.sh PASS
- 배포 뒤 Cloudflare 대시보드에 "Monday through Friday" 표시
