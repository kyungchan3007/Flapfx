# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `convert.ts` 순수 함수: 고시 단위 반영 양방향 환산
- `converter.tsx`: 두 입력칸 · 빠른 금액(원 1만 ~ 50만 · 외화는 고시 단위 기준)
- 송금 환율(tts · ttb)이 없으면 송금 줄 숨김
- 도메인 문서에 FX-06 추가

## 파일 계획
- apps/web/src/features/currencies/convert.ts
- apps/web/src/features/currencies/convert.test.ts
- apps/web/src/features/currencies/converter.tsx
- apps/web/src/features/currencies/currency-detail.tsx
- docs/domain/fx.md
- .agents/specs/0086-fx-converter/**

## 위험
- 기록 없음

## 검증 계획
- convert 단위 테스트
- 로컬 빌드 1280(엔) · 375(달러) 화면
- `bash .agents/checks.sh`

## 계획과 달라진 점
- 기록 없음
