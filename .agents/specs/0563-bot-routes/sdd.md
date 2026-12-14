# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- worker/routes.ts 의 WORKER_FIRST_ROUTES 에서 "/calc" 다음에 "/flights" · "/budget" · "/budget/*"
- wrangler.jsonc 의 assets.run_worker_first 도 같은 자리 같은 값
- 방문 기록 경로 거르기(geo-visit)는 이미 /flights · /budget · /budget/<금액> 을 받음 (작업 0560)

## 파일 계획
- builder
  - apps/web/wrangler.jsonc (보호)
  - apps/web/worker/routes.ts
  - .changeset/*.md (web patch)
- test
  - apps/web/worker/routes.test.ts (세 경로 포함 단언)
- .agents/specs/0563-bot-routes/**

## 위험
- Worker 를 지나는 요청이 늘어 요청 수 증가 → HTML 페이지 세 종류뿐 · 이미지 등 자산은 그대로
- 두 목록이 어긋나면 배포 설정과 코드가 달라짐 → routes.test.ts
- 보호 파일 → 사람 승인

## 검증 계획
- 단위: routes.test.ts
- 리뷰(review 자리) · CI gate

## 허점
- 새 페이지를 만들 때 이 목록에 넣는 것을 놓침 (0537 · 0560) · /prices/<나라> 같은 다른 경로도 빠졌는지 따로 확인 필요
