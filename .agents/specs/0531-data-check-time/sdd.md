# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- data-check.yml 의 cron 을 "30 9 * * 1-5" 에서 "20 3 * * 1-5" 로 바꾸고 주석을 맞춤
- 검사 규칙(latestWeekday)은 그대로 둠

## 파일 계획
- .github/workflows/data-check.yml
- .agents/specs/0531-data-check-time/**

## 계획 밖 변경 이유

## 위험
- 보호 파일(.github/workflows/**) 변경: 사용자가 채팅으로 직접 요청한 변경
- Worker 수집(03:00 UTC)이 늦거나 실패하면 12:20 검증이 누락을 잡음: 의도한 동작 (ensure-fx 예비 수집은 03:10 부터)

## 검증 계획
- 게이트 PASS · 예약 반영 뒤 다음 평일 이슈 704 댓글 시각 확인

## 허점
- 검증 시각을 수집 시각과 맞추지 않고 예약을 정함 (작업 0519)
