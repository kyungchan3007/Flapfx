# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- verification.other 조립은 순수 함수 하나(seo/verification.ts) · layout.tsx 는 결과만 사용
- 상수 NAVER_SITE_VERIFICATION 을 apps/web/src/shared/site.ts 에 추가
- 확인 결과: IndexNow 키 파일 · 스크립트 · 매일 워크플로 존재 · 운영 robots.txt 는 /design 만 막음 · Yeti · bingbot 요청 200

## 파일 계획
- apps/web/src/shared/site.ts (builder · 상수 NAVER_SITE_VERIFICATION)
- apps/web/src/shared/** 안 순수 함수 파일 1개 (builder)
- apps/web/src/app/layout.tsx (builder)
- 위 순수 함수 옆 *.test.ts · apps/web/src/checks/role-boundary.test.ts 의 앱 공통 목록에 seo/verification.ts 한 줄 (test)
- .agents/specs/0317-naver-verify/**
- .agents/orchestration/TASKS.md

## 위험
- 작업서가 이미 있는 IndexNow 를 새로 만들라고 적음: 작업 전 저장소에서 기존 기능 확인
- 함수 자리를 shared 바로 아래로 두면 role-boundary 규칙에 걸림

## 검증 계획
- 요구 1 · 2 단위 테스트
- CI 에서 `bash .agents/checks.sh` PASS

## 계획과 달라진 점
- 함수 자리를 shared 바로 아래에서 seo/ 안으로 옮김: role-boundary 규칙
