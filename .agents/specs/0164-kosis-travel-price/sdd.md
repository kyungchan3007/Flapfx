# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- 공식 명세 (2026-11-15 확인): KOSIS 개발가이드 https://kosis.kr/openapi/devGuide/devGuide_0201List.do
  - `GET https://kosis.kr/openapi/Param/statisticsParameterData.do?method=getList` · `orgId=101` · `tblId=DT_1J22001` · `itmId=T` · `objL1=T10` · `objL2=G03302`(국제항공료) / `I06102`(해외단체여행비) · `prdSe=M` · `format=json` · `jsonVD=Y` 필수
  - 정상은 배열 · `DT` 문자열 · `PRD_DE` YYYYMM · 오류는 HTTP 200 + `{"err","errMsg"}` 객체 · 필요한 필드(PRD_DE · DT)만 검사
  - 한도 요청당 4만 셀 · 분당 200건 · 2020=100 기준 (기준 개편 때 tblId 변경 가능)
  - 두 품목은 따로 요청 (`+` 구분자 인코딩 동작 미확인)
- series `kosis-cpi:air-fare` · `kosis-cpi:package-tour` · period `YYYY-MM` · source `kosis`
- API `features/indicators/kosis.ts` (파싱 · 오류 구분) · 매달 1일 회차에서 세계은행 수집과 분리해 최근 24개월 다시 받아 덮어씀
- 화면: travel-price 슬라이스에 지수 차트 · 작년 대비 · 달별 평균 · 원/달러 월평균 · 자료 없으면 "준비 중" · 페이지는 /flights (page.tsx 는 얇게 · 화면은 features)
- 3D 비행기: `public/models/plane.glb` 를 drei `useGLTF` 로 불러옴 · 크기 · 가운데 맞추기 · ACES 톤매핑 · RoomEnvironment + 오로라 점광 · 옅은 원형 배경판 · ContactShadows · 밝은 테마 몸체 회청색 · Stage · PlaneLazy · 움직임 줄이기 유지
- 담당 순서: test(먼저 FAIL · e2e 페이지 목록 · 메뉴 수) → builder(구현 · 이동) → geo(방문 집계 경로 · sitemap 확인)

## 파일 계획
- .agents/specs/0164-kosis-travel-price/**
- .agents/orchestration/TASKS.md
- apps/api/src/features/indicators/**
- apps/api/src/index.ts
- apps/api/src/env.ts
- apps/api/.dev.vars.example
- apps/api/src/scheduled-kosis.test.ts
- apps/web/src/features/travel-price/**
- apps/web/src/app/prices/page.tsx
- apps/web/src/app/flights/**
- apps/web/src/shared/site.ts
- apps/web/src/shared/site-nav.tsx
- apps/web/src/shared/*.test.ts
- apps/web/e2e/features.spec.ts
- apps/web/e2e-responsive/responsive.spec.ts
- packages/shared/src/domain/geo-visit.ts
- packages/shared/src/domain/geo-visit.test.ts
- apps/web/src/shared/api.ts
- apps/web/src/bff/**
- packages/ui/src/three/objects/plane.tsx
- packages/ui/src/three/scene/lazy.tsx
- apps/web/public/models/plane.glb
- packages/ui/src/three/lib/plane.ts
- packages/ui/src/three/lib/plane.test.ts
- packages/shared/src/**
- docs/domain/travel-price.md
- docs/design.md
- packages/ui/src/components/layout/nav-bar.tsx
- packages/ui/src/tokens.css

## 위험
- 실제 키 응답 형식(월별 PRD_SE · C2 필드) 미확인
- 모델 파일 약 230KB 추가로 페이지 무게 증가 (늦게 불러오기로 완화)
- 메뉴 7개로 늘어 좁은 화면 넘침

## 검증 계획
- fixture 기반 단위 테스트 (파싱 · 오류 · 키 없음 · 수집 분리 · 작년 대비 · 싼 달 · 준비 중 · 비행기 움직임 줄이기)
- e2e · 반응형 메뉴 수 · /flights 확인
- 밝은 · 어두운 테마를 미리보기 배포 캡처로 확인
- bash .agents/checks.sh

## 계획과 달라진 점
- 비행기: 코드 도형 → 3D 모델 파일 (사용자 결정 2026-11-15) · 밝은 화면 보임 개선 추가
- 여행 품목 영역: /prices → 새 페이지 /flights (사용자 결정 2026-11-15)
- nav-bar.tsx · tokens.css: 메뉴 7개로 320px 에서 "GEO 측정" 이 잘려 390px 아래에서 두 줄 감싸기 · 고정 메뉴 높이를 `--hav-nav-h` 변수로 (lead 결정)
- trip-scenes.tsx · scenes.tsx · budget-planner.tsx: 메뉴 두 줄일 때 가려지지 않게 고정 · 앵커 위치를 `--hav-nav-h` 로 (390px 이상 값은 그대로)
- flights-page.tsx · plane-model.ts: travel-price 슬라이스 안의 화면 · 모델 상수
- lazy.tsx: PlaneLazy 추가 (파일 계획 누락)
- apps/api/src/log.ts: 로그에서 KOSIS 주소의 apiKey 값 가림 (인증키가 주소에 포함)
- 0163(PR #178) 머지 뒤 main 위로 다시 쌓음
