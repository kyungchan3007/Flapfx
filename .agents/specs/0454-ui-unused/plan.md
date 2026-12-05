# 0454 안 쓰는 범용 UI 부품 정리 (Quick · 지우기만)

작업 의도: [prd.md](prd.md) · [sdd.md](sdd.md) · Refs #570 #550

## 할 일
1. 사용처 다시 확인(builder): 6개 부품마다 `@hav/ui/...` · 상대 경로 · 동적 `import()` · `next/dynamic` · 문자열 경로 · 테스트 · e2e · 어드민 · 결과를 이 문서 "사용처 확인"에 · 쓰는 곳이 있으면 지우지 않고 lead 에 알림
2. 지우기: 부품 · 전용 테스트 · 전용 훅 · lib · CSS (다른 곳이 안 쓰는 것만)
3. `packages/ui/package.json` exports · sideEffects 목록에서 뺌
4. three.js 의존성: 그대로 (apps/web intro scene 이 `three` 를 씀 · lead 확인) · `three/` 에 남는 파일(plane.tsx · lib 등)이 쓰는 `@react-three/*` 도 남는 파일이 쓰면 그대로
5. 보관 부품 목록 `packages/config/kept-parts.json`(0452 · 보호 파일): 지운 파일 빼기 · three/ 가 남으면 dirs 그대로 → 바뀌면 harness-approved 필요
6. 문서: 지운 부품을 "있는 부품"처럼 적은 곳(docs/design.md 등) 고침 · 지난 .agents/specs 는 그대로

## 미리 본 것 (lead)
- `apps/web/src/checks/home-flap-board.test.ts` 50~52행이 plane.tsx · plane-route.tsx · stage.tsx 해시를 고정("부품 파일은 그대로" 결정) · 70행이 lazy.tsx 를 읽음 → test 가 고침
- `client-boundary.test.ts` · `role-boundary.test.ts`(kept-parts 읽음) 확인 필요

## 파일 계획
- packages/ui/src/three/**
- packages/ui/src/components/motion/**
- packages/ui/src/components/text/**
- packages/ui/package.json
- packages/config/kept-parts.json
- package.json
- package-lock.json
- docs/design.md
- docs/architecture.md
- apps/web/src/checks/**
- packages/ui/src/**/*.test.ts
- .agents/specs/0454-ui-unused/**
- .agents/orchestration/TASKS.md

## 사용처 확인
- block-tower · plane-route · scene/lazy · lazy-near · date-text: 앱 · 패키지의 import · 동적 import · 문자열 경로에서 쓰는 곳 없음(서로끼리와 테스트만) → 지움
- **scene/stage.tsx 는 지우지 않음**: 남는 `objects/plane.tsx` 가 가져다 씀 (plane.tsx 자체는 lazy 를 지우면 쓰는 곳 없음 · 대상 목록 밖이라 그대로 · lead 판단)
- 같이 지움: `three/lib/tower.ts` · `tower.test.ts`(블록 탑 전용) · `three/lib/plane-route.ts` · `plane-route.test.ts`(경로 비행기 전용)
- exports · sideEffects 는 바꿀 항목 없음(무늬 경로) · three 의존성 그대로 · kept-parts 의 files 만 비움

## 확인 (test)
- typecheck · lint · 단위 · 운영 · 어드민 빌드 · 번들에서 빠진 것 기록 · 화면 변화 없음 · gate

## 계획 밖 변경 이유
- 바뀐 파일 24개(Quick 기준 10 넘음): 부품 · 전용 lib · 테스트 지우기와 의존성 빼기뿐이라 Quick 유지

## 확인 기록 (test · dce8219a)
- typecheck · lint · test 18/18(ui 304 · web 1158) · node 235/235 · 웹 · 어드민 build
- develop 대비 CSS · JS 결과물 같음 → 지운 부품은 원래 결과물에 없었음 · 화면 코드 변화 없음

## 추가 결정 (사용자 13:31)
- 결과(builder): plane.tsx · stage.tsx · lib/plane(+테스트) 지움 · packages/ui 의 three · @react-three/fiber · drei · @types/three 와 exports `./three/*` 두 줄 뺌 · kept-parts 는 dirs · files 모두 빈 목록 · apps/web 의 three 는 그대로
- plane.tsx · scene/stage.tsx · three/lib/plane(+테스트) 도 지움 · three/ 가 비면 kept-parts.json dirs 에서도 뺌
- 의존성: `three` 는 apps/web intro scene 이 씀 → apps/web 쪽은 그대로 · packages/ui 의 three · @react-three/* 는 다른 곳이 안 쓰면 packages/ui/package.json 에서 뺌 (package-lock.json 바뀜 · 보호)
- plane.glb 는 지우지 않음: 인트로 비행기가 씀(packages/shared domain/travel.ts:191 · intro scene.ts:470) · lead 가 검색 결과를 앞 10줄만 보고 참조 0 으로 잘못 판단 → builder 가 바로잡음

## 확인 기록 (test · 22769f60 · 추가 삭제 뒤)
- typecheck · lint · test 18/18(ui 280 · web 1156) · node 235/235 · 웹 · 어드민 build
- develop 대비 JS 같음 · 웹 CSS 는 안 쓰는 .blur 규칙 1개(212B) 빠짐 · 어드민 CSS 같음
- 인트로(1280 · 1440): canvas 1 · /models/plane.glb 200 · 오류 없음 · 캡처 같음
