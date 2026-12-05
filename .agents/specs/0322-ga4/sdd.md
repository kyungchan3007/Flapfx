# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 정적 내보내기(`output: "export"`)라 미리보기 · 운영 빌드가 같음: 빌드 값 대신 브라우저 hostname 으로 운영 판정
- 판정은 순수 함수(hostname → boolean) 하나 · tsx 는 결과로 그리기만
- @next/third-parties 대신 `next/script`(afterInteractive)로 gtag.js 호출: 새 패키지가 보호 파일 package-lock 을 바꾸지 않게
- 측정 ID 는 apps/web/src/shared/site.ts 상수 한 곳
- UTM 은 GA4 가 스스로 읽으므로 코드 추가 없음 · query 를 지우는 곳 없는지만 확인 · CSP 머리글 없음
- 운영 화면 코드 변경이라 `.changeset` 에 `"@hav/web": patch`

## 파일 계획
- apps/web/src/shared/site.ts (builder · GA_MEASUREMENT_ID)
- apps/web/src/shared/seo/analytics.ts · analytics 를 그리는 부품(apps/web/src/shared/seo/ 안) (builder)
- apps/web/src/app/layout.tsx (builder)
- .changeset/*.md (builder)
- 위 옆 *.test.ts · apps/web/src/checks/role-boundary.test.ts 목록 · apps/web/e2e/** · .agents/e2e-map.json (test)
- .agents/specs/0322-ga4/**
- .agents/orchestration/TASKS.md

## 위험
- shared 바로 아래 새 파일은 role-boundary 검사에 걸림: seo/ 안에 둠
- 미리보기 숫자가 운영 집계에 섞일 위험: hostname 판정 테스트로 막음

## 검증 계획
- 순수 함수 단위 테스트 · e2e 로 운영 외 주소 요청 0개 확인
- CI 에서 `bash .agents/checks.sh` PASS

## 계획과 달라진 점
- 기록 없음
