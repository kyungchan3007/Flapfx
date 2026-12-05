# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- 선택지 이름을 규칙 파일에서 줄이고 설명은 폼 안내 글로 이동
- 넘기는 칸은 줄바꿈 또는 끝 흐림 마스크로 처리
- 작업실 장면 높이를 휴대폰 기준으로 축소

## 파일 계획
- apps/web/src/features/import-calc/{rules.ts,calc-form.tsx}
- apps/web/src/features/currencies/currency-list.tsx
- apps/web/src/features/travel-price/price-bands.tsx
- apps/web/src/features/log/log-body.tsx
- packages/ui/src/components/tabs.tsx
- .agents/specs/0111-narrow-text/**

## 위험
- 선택지 이름 단축으로 뜻이 덜 드러남: 안내 글로 보완

## 검증 계획
- 반응형 점검 48화면 · 320 화면 육안 확인
- bash .agents/checks.sh

## 계획과 달라진 점
- 기록 없음
