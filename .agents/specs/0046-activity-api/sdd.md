# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `.agents/scripts/activity.mjs`: 도구 → 종류 · 고정 한국어 문장 · 파일 이름 · 작업 번호 · 결과만
- 훅: PreToolUse(밖 쓰기 막힘이면 막음 기록) · PostToolUse(종류 · 결과) · 항상 exit 0 · 1.5초 제한
- API `features/activity/`: `POST /activity` (`ACTIVITY_TOKEN`) · `GET /activity` 공개 · D1 `activity_events` · 최근 500개 유지 · CORS 없음
- 보내는 곳 기본 배포 API · `TRIPFX_ACTIVITY_URL` 로 변경 가능

## 파일 계획
- .agents/scripts/activity.mjs
- .agents/scripts/harness.test.mjs
- .claude/settings.json
- apps/api/**
- packages/shared/**
- docs/design.md
- docs/architecture.md
- package.json

## 위험
- 기록에 비밀값이 섞일 위험 → 명령 · 내용 미전송 · 비밀 모양 치환
- 보호 파일 변경 (사용자 결정으로 승인)

## 검증 계획
- 거르는 규칙 테스트 4개 · API 테스트 (토큰 없음 404 · 틀림 401 · 관리 토큰 거부 · 모양 검사)
- 로컬 D1 에 505개 보내 500개 유지 확인
- 로컬 훅 → API → GET 실제 기록 · `bash .agents/checks.sh`

## 계획과 달라진 점
- 기록 없음
