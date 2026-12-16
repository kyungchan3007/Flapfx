# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 공통 LineChart (packages/ui) 에 선택지 하나: phone 일 때 끝 말풍선 대신 끝 점 · 오른쪽 여백을 왼쪽과 같게 (예: `phoneEnd: "dot"`)
  - 기본값은 지금 모양 · 이 그래프만 켬 → 홈 · 통화 등 다른 사용처 그대로
- 값 목록 · 위 한 줄 (apps/web import-price)
  - 목록 자료(이름 · 달 · 값 · 표시 모양)는 import-price-chart.ts 에서 만듦 (말풍선과 같은 end 값을 씀) · tsx 는 그리기만
  - 목록과 위 한 줄의 휴대폰 / 넓은 화면 전환은 CSS 컨테이너 폭 조건(그래프 칸 560 미만)으로 · 자바스크립트 판정 없음 → 목록이 처음부터 자리를 잡아 높이가 움직이지 않음
  - 넓은 화면은 지금 범례 줄 그대로
- 주의: LineChart 의 phone 판정은 지금도 폭 측정(useElementWidth) 뒤 정해짐 · 그래프 자체 높이 전환은 원래 있던 동작이라 이 작업에서 바꾸지 않음 · 목록 쪽만 CSS 로 처음부터 정함

## 파일 계획
- builder
  - packages/ui/src/lib/chart/line-chart-layout.ts · packages/ui/src/components/data/line-chart.tsx (선택지 추가)
  - apps/web/src/features/import-calc/import-price/import-price-chart.ts (목록 자료)
  - apps/web/src/features/import-calc/import-price/import-price-section.tsx (위 한 줄 · 목록 · 선택지 켬)
  - 같은 폴더 css 또는 기존 스타일 파일 (컨테이너 조건)
  - .changeset/*.md (@hav/web · @hav/ui 등급은 사용자 확인 · 제안 web patch · ui minor(선택지 추가))
- test
  - import-price.test.ts (목록 값 = 말풍선 값 · 못 받은 값 빈 표시)
  - packages/ui line-chart-layout 테스트 (선택지 끔 = 지금 그대로 · 켬 = 말풍선 없음 · 좌우 여백 같음)
  - storybook 직구 계산기 수입물가 스토리 (270 · 320 · 390 · 591 · 768 · 1440)

## 위험
- CSS 폭 조건(목록)과 LineChart phone 판정(JS 폭)이 어긋나 한쪽만 바뀜 → 둘 다 같은 그래프 칸 폭 560 기준 · 스토리 591 · 592 근처 확인
- 공통 컴포넌트 변경이 다른 그래프에 번짐 → 기본값 그대로 · 테스트

## 검증 계획
- 작업 종류: 보이는 값 ① · 위치 ② · 목록 값 ③ → 목록 값 · 선택지 테스트 추가
- 로컬: 고친 테스트 · 스토리 · typecheck · lint · 전체는 CI

## 계획과 달라진 점
