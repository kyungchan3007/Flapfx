# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `features/import-calc/rules.ts`: 세금 기준값 · 출처 · 확인한 날 (IMP-03)
  - 목록통관 미국 200달러 · 그 밖 150달러 · 일반통관 150달러 (관세청 예상세액 조회, 2026-10-29)
  - 한도 초과 시 물건 값 + 국제 운임 과세 · 부가세 = (과세가격 + 관세) × 10%
- 계산은 순수 함수 + 테스트 (IMP-02 ~ 05)
- 돼지 저금통 `@hav/ui/three/piggy` (표정 이름만)
- 주소 통화는 useSyncExternalStore 로 읽음 (서버 그림은 달러)

## 파일 계획
- apps/web/src/features/import-calc/**
- apps/web/src/app/calc/**
- apps/web/src/features/currencies/currency-detail.tsx
- apps/web/src/shared/**
- packages/ui/src/three/piggy.tsx
- docs/domain/import-calc.md
- docs/design.md

## 위험
- 관세청 기준 변경 시 rules.ts 갱신 필요

## 검증 계획
- 계산 테스트 (한도 안 · 딱 · 넘음 · 미국 · 그 밖 · 엔 100 단위 · 음수 · 숫자 아님 · 달러 환율 없음)
- 로컬 입력 · 주소 통화 · 휴대폰 폭 · 손 계산 대조
- `bash .agents/checks.sh`

## 계획과 달라진 점
- 계획 밖: `packages/ui/src/components/nav-bar.tsx`: 메뉴 4개로 휴대폰에서 "만드는 중" 이 잘려 메뉴 줄 가로 스크롤 · 간격 축소
- effect 안 setState 를 린트가 막아 useSyncExternalStore 로 변경
- 돼지 얼굴이 안 보여 몸 방향 조정
