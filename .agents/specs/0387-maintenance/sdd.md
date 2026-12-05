# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- apps/web/maintenance/ 에 사이트 빌드 밖 묶음: index.html(시안 그대로 · 외부 파일 없음) · worker.ts(응답 만드는 부분은 순수 함수)
- 켜기: 지금 배포 버전 ID 를 먼저 출력 · 기록한 뒤 설정 파일 없이 wrangler deploy(routes 미지정이라 붙은 도메인 유지)
- 끄기: 기록한 버전 ID 로 wrangler rollback
- 대상 Worker 이름은 인자 · 환경 변수, 운영이면 확인을 묻고 --yes 로 건너뜀 · 시험은 다른 이름으로
- 사용법은 docs/maintenance.md 에 · 비밀값은 어디에도 쓰지 않음

## 파일 계획
- builder: apps/web/maintenance/{index.html,worker.ts,…스크립트} · package.json(scripts 두 줄) · docs/maintenance.md
- test: apps/web/maintenance/*.test.ts(응답 순수 함수) · 점검 화면 반응형 측정(320~1600 · 넓은 글꼴 · 둘째 문장 새 줄) · 켜기/끄기를 시험 이름 Worker 에서 한 번(운영 이름 금지) · spec 을 새로 쓰면 .agents/e2e-map.json 에도
- .agents/specs/0387-maintenance/** · .agents/orchestration/TASKS.md

## 위험
- 시험 중 실수로 운영 Worker 에 배포
- 켜 둔 동안 main 푸시 · 다시 빌드 후크가 돌면 정상 사이트가 다시 배포되어 점검 화면이 내려감

## 검증 계획
- 단위: 응답 순수 함수(상태 · 헤더 · 본문)
- 점검 화면 반응형 측정 · 시험 Worker 에서 켜기 · 끄기 한 번

## 계획과 달라진 점
- apps/web/maintenance/html.d.ts 추가(계획 밖): HTML 을 글로 가져오는 타입 선언
- wrangler 가 위 폴더의 사이트 설정을 섞어 읽어, 설정 없는 .tmp/maintenance-deploy 로 복사한 뒤 --cwd 로 배포하도록 바꿈
- 시험 Worker flapfx-maint-test 는 다음 시험용으로 남김(정상 버전으로 되돌려 둠)
- 휴대폰 켜기 워크플로는 docs 초안만 · 사람 승인과 Cloudflare API 토큰 Secret 필요
