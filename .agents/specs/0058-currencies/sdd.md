# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 국기 → `@hav/ui/flag` (나라 코드만)
- 통화 이름 · 지역 표 · 환율 글자 · 신호 문장 → `@hav/shared/currency` (순수 함수 · 테스트)
- 동전 → `@hav/ui/three/coin` (기호 · 신호 색만)
- `/currencies` 는 달러를 보여 줌

## 파일 계획
- packages/shared/src/currency.ts
- packages/shared/src/currency.test.ts
- packages/shared/package.json
- packages/ui/src/components/flag.tsx
- packages/ui/src/three/coin.tsx
- packages/ui/package.json
- apps/web/src/features/currencies/**
- apps/web/src/features/home/**
- apps/web/src/app/currencies/**
- apps/web/src/shared/**
- apps/web/package.json
- package-lock.json
- docs/design.md
- docs/domain/fx.md

## 위험
- 예비 출처 엔 단위(1)가 섞여 그래프가 튐

## 검증 계획
- currency 순수 함수 테스트 (1년 최저 · 최고 · 그래프 점 포함)
- 로컬 빌드 페이지 수 · 목록 동작 · 휴대폰 폭
- `bash .agents/checks.sh`

## 계획과 달라진 점
- 계획 밖: package-lock.json (보호 파일): country-flag-icons 소속이 apps/web → packages/ui 로 바뀜 · 새 패키지 없음 · harness-approved 라벨로 승인
- 엔 1 단위 값을 화면에서 `toUnit` 으로 맞춤 · 동전 기호 방향 +90° · 로컬 주소 .html 허용 · 휴대폰 격자 넘침 수정
