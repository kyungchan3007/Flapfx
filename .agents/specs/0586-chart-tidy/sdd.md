# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 크기 표: line-chart-layout.ts · month-bars-layout.ts 에 `PHONE` · `WIDE` 객체(점 반지름 · 글 크기 · 상자 둥근 정도 · 간격 등) · tsx 는 `const z = sizes(phone)` 로 받아 씀
- 위치 계산: 꼬리표(tx · ty) · 끝 값 상자(bx · by) · 눈금 글 x · textAnchor · 연도 꼬리표 꼬리 위치 · 기준선 색 · 글 색(kind) → 같은 계산 파일 순수 함수
- 흐릿함(focus) 같은 한 줄 판단도 함수로 · 삼항 안 삼항(rv 등)은 if 문 함수로
- 움직임 시간표(at · span)는 지금 자리 그대로
- month-bars.css 는 그대로 (이미 3층)

## 파일 계획
- builder
  - packages/ui/src/components/data/line-chart.tsx
  - packages/ui/src/components/data/month-bars.tsx
  - packages/ui/src/lib/chart/line-chart-layout.ts
  - packages/ui/src/lib/chart/month-bars-layout.ts
  - .changeset/*.md (`"@hav/ui": minor`)
- test
  - packages/ui/src/lib/chart/line-chart.test.ts · month-bars-layout.test.ts (옮긴 함수 · 크기 표 단위)
  - 깨지는 기존 소스 검사가 있으면 고침
- .agents/specs/0586-chart-tidy/**

## 버전 등급
- `@hav/ui` minor: 계산 파일은 `./lib/*` 내보내기 경로라 함수가 늘면 새 내보내기 (.changeset/README.md "함수 · 타입 · 내보내기 경로 추가")

## 위험
- 두 그래프는 운영 여러 화면 · 어드민에서 씀 → 기존 그래프 스토리 · 어드민 단위가 CI 에서 확인
- 크기 표로 모으다 값 하나가 바뀌면 모양이 달라짐 → 값은 옮기기만 · 단위 테스트가 표 값을 지금 값과 대조

## 검증 계획
- 작업 종류: 모양 그대로 + 로직 이동 → 계산 함수 · 크기 표 단위만 새로 · 새 스토리 · e2e 없음
- test: 단위 먼저(FAIL) → builder 구현 → CI gate

## 커밋 경고 판단
- 기록 없음

## 허점
- 기록 없음
