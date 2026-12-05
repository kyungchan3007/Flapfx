# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 브라우저가 `/bff/activity` 를 5초마다 (`after` 로 새 것만 · 탭이 숨으면 정지)
- 지난 작업 · 작업 이름: 빌드 때 GitHub API (머지된 PR · 이슈 제목)
- `Reveal` · `CountUp` 을 `@hav/ui` 로 이동 · 고정폭 글꼴 토큰
- 상태 계산 · GitHub 응답 읽기는 순수 함수 (테스트)

## 파일 계획
- apps/web/src/app/log/**
- apps/web/src/features/log/**
- apps/web/src/features/home/**
- apps/web/src/shared/**
- packages/ui/**
- package-lock.json
- docs/design.md
- docs/architecture.md

## 위험
- 인증 없는 GitHub API 는 빌드 서버 IP 공유로 한도 소진 가능

## 검증 계획
- 상태 계산 · GitHub 응답 테스트
- 로컬 `wrangler pages dev` + 로컬 API 로 실시간 기록 확인
- 1280 · 375 화면 · `bash .agents/checks.sh`

## 계획과 달라진 점
- 계획 밖: `.claude/launch.json`: 로컬 BFF 미리보기(8791) 설정 한 줄
- 휴대폰에서 메뉴가 숨어 있어 늘 보이게 변경
- 미리보기 빌드에서 GitHub 403 → 빌드 비밀값 `GITHUB_TOKEN` 이 있으면 사용 (결과물 토큰 흔적 0 확인)
