# SDD: 어떻게

> 요구사항: [prd.md](prd.md) · 작업서: claude-desktop 큐 (qitem-20261207131706)

## 접근
1. test: resp-audit WIDTHS 맨 앞에 270 · 다른 반응형 spec(setViewportSize 로 좁은 폭을 맞추는 spec)의 최소 폭 점검 · 320 등이면 270 으로
2. test: RESP_AUDIT_LIST=1 · 270 만으로 resp-audit 을 돌려 위반 목록(.tmp/resp-audit/list-*.json · 캡처) → lead 에 페이지 · 요소 · 위반 종류
3. builder: 위반마다 제품 화면 수정 · 토큰 · 기존 규칙(cqw · 줄바꿈 · min-width: 0 등) 안에서 · 넓은 글꼴 포함 270 에서 확인
4. test: 270 resp-audit 다시 · 바꾼 spec 만 로컬
- 순서: 1 · 2 (test) → 3 (builder) → 4 (test) · 위반이 0 이면 3 없이 PR
- 작업 폴더 자리마다 따로 (떨어진 HEAD · push HEAD:브랜치)

## 파일 계획
- apps/web/e2e/resp-audit.spec.ts
- apps/web/e2e/** 중 좁은 폭을 맞추는 spec (최소 폭 맞춤)
- apps/web/src/** · packages/ui/src/** 중 270 위반 화면 (2 결과로 확정 · builder 가 실제 파일을 trace 에)
  - /prices 경로 칸(넓은 글꼴 · tap-44 칸이 기둥 65%) · 경로 카드 펼친 줄 '하루 예산' 폭 2px
  - /calc 한도 초과 · 관세율 없음 아래 구간 9px 밀림 · 휴대폰 요약 띠 16px 잘림 · 안내 줄 h-14 칸 밖
  - / 검색 안내 글 잘림(기본 hero · 엽서 장)
  - /currencies/USD 큰 환율 숫자 두 줄
- apps/web/e2e-responsive/responsive.spec.ts · apps/admin/e2e/not-found.spec.ts (최소 폭 270 · 모든 화면 같은 기준)
- .agents/specs/0506-min-270/**

## 계획 밖 변경 이유
- builder 가 고친 실제 파일: apps/web/src/features/prices/bands/price-bands.tsx · prices/route/price-route-list.tsx · import-calc/calculator/calc-form.tsx · calc-result.tsx · home/hero/hero.css · currencies/detail/currency-detail.tsx
- .changeset/min-270-screens.md: 운영 화면이 바뀌어 web patch 기록
- Quick → Full: 바뀐 spec 18개 + 제품 화면 여러 곳 (파일 10개 넘음) · trace 추가

## 위험
- 270 에서 위반이 많음 → 페이지별로 묶어 단계 커밋 · 10개 넘으면 Full
- 좁은 폭 수정이 넓은 폭 배치를 바꿈 → resp-audit 전 폭(경계 폭 목록) 통과로 확인
- 동적 변화로 높이 · 위치 움직임 → resp-audit e 항목 그대로 통과
- 접근성: 줄어든 글자 · 탭 크기 44 · 대비 유지 (tap-44 · min-12 spec 통과)

## 검증 계획
- 270 resp-audit 보통 · 넓은 글꼴 0 위반
- 바꾼 spec 로컬 (test)
- PR gate · review 꼭 고침 0
- develop 머지 뒤 미리보기 주소 + 270 폭 볼 경로

## 허점
- 0505 prd 에 "최소 270 (가정)"을 적고도 실제 폭 목록을 확인하지 않음 · 리뷰 꼭 고침을 낮춤
