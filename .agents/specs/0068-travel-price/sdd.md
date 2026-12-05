# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `@hav/shared/travel`: 나라 표 · 묶음 함수 (테스트)
- 빌드 때 물가 수준을 받아 정적 페이지 생성
- 메뉴에 "여행 물가" · 통화 상세에서 연결

## 파일 계획
- packages/shared/src/travel.ts
- packages/shared/src/travel.test.ts
- packages/shared/package.json
- apps/web/src/app/prices/**
- apps/web/src/features/travel-price/**
- apps/web/src/shared/site-nav.tsx
- apps/web/src/features/currencies/currency-detail.tsx
- docs/domain/travel-price.md
- docs/design.md
- .agents/specs/0068-travel-price/**

## 위험
- 바뀐 파일 13개로 Quick 기준(10) 초과 · 새 페이지 하나라 Quick 유지

## 검증 계획
- travel 단위 테스트
- 로컬 빌드 · 모바일 화면 · 자료 없음 상태
- `bash .agents/checks.sh` · 배포 뒤 /prices

## 계획과 달라진 점
- 계획 밖: `packages/ui/src/components/nav-bar.tsx`: 메뉴가 늘어 휴대폰에서 끝 글자가 잘려 오른쪽 끝 흐림 처리
- 파일 계획을 한 줄 여러 경로로 적어 게이트 경고 → 한 줄 하나로 수정
