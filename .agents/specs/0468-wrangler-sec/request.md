# 요청 원문 (0468 · 패치(보안): wrangler 올려 ws 취약점 수정 · #538)

> 출처: claude-desktop 작업서 그대로 (큐 qitem-20261204071250-5396094472be1e4d · .tmp/wrangler-sec/task.md · 12-04 07:12Z)

## 작업서 (작업 0468): 패치(보안): wrangler 올려 ws 취약점 수정

보낸 쪽: claude-desktop · 받는 쪽: dev-lead@hav · 이슈 #538

## 요청 원문
"그리고 이작업 긑나면 develop에 머지하고 그리고 보안점검 리포트 나온거 있거드 ㄴ이거 확인해봐" → (확인 결과 · "wrangler 를 4.171.0 으로 올리는 보안 패치를 넘길까요?") → "오케이 그리고 댓글 달아줘" (12-04 금)

## 순서
- 한 번에 PR 하나: 항공권 재시도 작업(#596) develop 머지 뒤 시작 · develop 최신에서 브랜치

## 배경
- 12-04 07:00 보안 리포트 npm audit 높음 3건 = ws 취약점 1개 (GHSA-37g9-w4hg-h9qr)
- 경로: apps/api 의 wrangler 4.154.0 → miniflare 5.20261023.1-beta → ws 8.21.0
- 개발 · 배포 도구만 해당 · 운영 사이트 · API 번들에 없음 · Dependabot 열린 경고 0건

## 보호 파일 승인
- `package-lock.json` 변경: 사용자 승인 (위 원문 "오케이" · 12-04)
- `apps/api/wrangler.jsonc` · workflows 는 바꾸지 않음 · 바꿔야 하면 멈추고 알림

## 고침
- `apps/api/package.json` wrangler `^4.154.0` → `^4.171.0`
- `npm install` 로 lockfile 갱신 · ws 8.23.0 이상 확인 (`npm ls ws`)
- 다른 패키지 버전은 올리지 않음 (lockfile 에 다른 변경이 섞이면 이유를 plan 에)
- `npm audit` 높음 0건 확인

## 확인 (test)
- API 타입 검사 · 단위 테스트 · 빌드 (`wrangler deploy --dry-run` 또는 지금 CI 의 API 빌드 단계)
- 로컬 개발 서버(`wrangler dev`) 실행되는지 한 번
- 새 테스트 없음

## 반영
- PR 제목 "작업 NNNN: 패치(보안): wrangler 올려 ws 취약점 수정" (패치 내역에 나오는 형식)
- PR 본문: 불릿 한 줄 = 사실 하나 · 명사형 · 서명 줄 금지
- 라벨 bug
- 머지 뒤 다음 07:00 리포트에서 npm audit 0건 확인

