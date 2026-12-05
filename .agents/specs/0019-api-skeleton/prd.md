# PRD: 무엇을 · 왜

## 문제
- 데이터 수집 · 알림이 들어갈 API 가 없음
- 사용자 결정: 화면보다 데이터 먼저 · 저장소는 D1 · 나중에 바꿀 수 있게

## 목표
- `apps/api`(@hav/api) 뼈대: Hono on Workers · D1 · Drizzle · Cron 자리
- 환율 · 물가 · 수집 기록 테이블 스키마 + 첫 마이그레이션 · `/health`

## 비목표
- Cloudflare 배포 · 실제 D1 생성 · 비밀값 (사람 몫) · 수집 코드 (별도 작업)
- 공개 일지를 DB 에 두지 않음 (사용자 결정: 커밋 · PR 로 공개)

## 애매한 곳
- drizzle 안정판 사용 (가정: rc 회피)
- drizzle-kit 의 개발 도구 취약점 4개 수용 (가정: 배포 코드 밖)
- 금액 REAL · Cron 평일 03:00 UTC (가정)
- `database_id` 는 자리 값 · 사람이 생성 뒤 입력
- 보호 목록에 wrangler 설정 · 스키마 · 마이그레이션 추가 (에이전트 승인)

## 완료 기준
- 로컬 D1 마이그레이션 적용 · `/health` 200 · 없는 경로 404
- typecheck · test · build 통과 · 게이트 · CI
