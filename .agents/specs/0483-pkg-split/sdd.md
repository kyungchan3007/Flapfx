# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 옮기기 전 다시 확인: 각 파일을 가져오는 곳이 정말 한 앱뿐인지 grep (테스트 · e2e · 스토리북 · 스크립트 · 워크플로) · 다른 곳이 쓰면 그 파일은 옮기지 않고 보고
- git mv 로 옮겨 이력 유지 · 파일 하나 묶음마다 가져오는 곳을 앱 안 상대 경로 · 별칭으로 바꿈
- 옮긴 파일이 shared 의 남는 파일(계약 · 유틸)을 쓰면 @hav/shared/<경로> 로 가져옴
- packages/shared · edge package.json exports 에서 옮긴 경로 삭제
- 웹 role-boundary 허용 목록 · 그 테스트를 새 묶음 폴더에 맞춤
- .changeset: @hav/shared major · @hav/edge major · README 에 edge 줄 (shared 와 같은 기준)
- 순서 (한 커밋 = 한 단계): 웹 6개 → 어드민 noindex → API activity → exports 삭제 → 버전 기록 · 기준표 → 문서 경로

## 대안 · 트레이드오프
- 패키지에 두고 어드민 반영 때 걸러 보내기: 반영할 때마다 손이 감 · 구조 기준과 어긋남
- ui 도 나누기: 사용자 결정으로 하지 않음

## 파일 계획
- packages/shared/src/domain/{airfare,destination-search,freshness,fx-schedule,geo-visit,route-tabs}.ts 와 그 테스트 → apps/web/src/shared/**
- packages/edge/src/noindex.ts (와 테스트) → apps/admin/worker/**
- packages/shared/src/contracts/activity.ts (와 테스트) → apps/api/src/features/activity/**
- packages/shared/package.json · packages/edge/package.json (exports)
- apps/web/package.json · apps/admin/package.json (@hav/edge 선언) · package-lock.json (보호 · 사용자 승인)
- apps/web/src/** · apps/web/e2e/** · apps/web/scripts/** (가져오는 경로)
- apps/web/src/role-boundary.test.ts · apps/web/src/checks/** (허용 목록 · 경로 검사)
- apps/admin/worker/** · apps/api/src/** (가져오는 경로)
- .changeset/*.md · .changeset/README.md
- docs/architecture.md · docs/domain/fx.md · .agents/orchestration/team.md · rigs/hav/rig.template.yaml (경로 설명)
- .agents/specs/0483-pkg-split/** · .agents/specs/0482-request-local/prd.md (어드민 PR 범위 보충)

## 계획 밖 변경 이유
- docs/domain/airfare-calendar.md: 옮긴 airfare 도메인 파일 경로 설명

## 위험
- 경로를 놓쳐 빌드 · 테스트 실패: typecheck · 전체 단위 · 세 앱 빌드로 잡음
- 결과물이 달라짐(번들 순서 · 해시): build-compare 로 전후 비교 · 다르면 원인 기록
- package-lock.json(보호) 변경: exports 만 바꾸면 lock 은 그대로일 것 · 바뀌면 멈추고 보고
- 웹 구조 검사(role-boundary · checks)가 새 폴더를 막음: 허용 목록 · 테스트 함께 고침

## 검증 계획
- grep: 옮긴 경로(@hav/shared/airfare-domain · destination-search · freshness · fx-schedule · geo-visit · route-tabs · activity · @hav/edge/noindex) 가져오는 곳 0
- typecheck · lint · 단위: web · admin · api · packages
- 빌드: web · admin · api
- .agents/scripts/build-compare.mjs: 옮기기 전(origin/develop) · 뒤 웹 · API 결과물 비교
- changeset status
- 로컬 e2e 는 고친 spec 만 · gate (develop 대상은 build 까지)

## 계획과 달라진 점
- 웹 안 자리: airfare → shared/airfare · destination-search → shared/trip · freshness · fx-schedule → shared/rate · geo-visit → shared/seo · route-tabs → shared/prices
- noindex → apps/admin/worker/noindex.ts · activity → apps/api/src/features/activity/contract.ts
- geo-visit 은 geo 담당 파일: team.md · rig 템플릿 경로도 고침 · geo 에 알림
- 웹 · 어드민의 @hav/edge 선언이 "^0.0.0" 이라 edge major 뒤 changesets 가 웹을 patch 대상으로 삼음 → "*" 로 바꿈 · package-lock(보호) 변경은 사용자 승인
