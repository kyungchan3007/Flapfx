# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 막대 카드 달 범위 (fx-drivers-view.ts)
  - 막대 카드는 첫 달 ~ 마지막 발표 달까지만 칸을 만듦 · 축 끝 글자는 마지막 발표 달 · "발표 전" 글자 없음
  - 네 카드가 함께 쓰는 고른 달(use-fx-drivers)은 첫 달이 같으므로 인덱스 그대로 · 막대 카드의 누름 위치는 자기 칸 수로 계산
  - 고른 달이 막대 카드 범위 밖(발표 전 달)이면 그 카드 말풍선 없음
- 값 글자 · 점선 (fx-drivers-layout.ts · fx-bar-chart.tsx · fx-drivers.css)
  - 값 글자 left = 마지막 막대 가운데 · translateX(-50%) · 양수는 칸 위 바깥(bottom: 100%) · 음수는 칸 아래 끝
  - 점선: 마지막 막대 끝 → 값 글자 · 1px 점선 var(--hav-line) · aria-hidden
  - .fxd-cap 의 margin-left · transition: all 걷어냄
  - 양수 값 글자가 칸 위로 나가는 자리는 지금 카드 안 여백 안 (카드 · 칸 높이 그대로)
- 0595 의 "막대 오른쪽 · 막대 끝 높이" 규칙과 그 단위 테스트 · 스토리 검사는 새 규칙으로 바꿈

## 파일 계획
- builder
  - apps/web/src/features/currencies/fx-drivers/fx-drivers-view.ts
  - apps/web/src/features/currencies/fx-drivers/fx-drivers-layout.ts
  - apps/web/src/features/currencies/fx-drivers/fx-bar-chart.tsx
  - apps/web/src/features/currencies/fx-drivers/fx-driver-card.tsx (필요하면)
  - apps/web/src/features/currencies/fx-drivers/use-fx-drivers.ts (막대 카드 누름 위치)
  - apps/web/src/features/currencies/fx-drivers/fx-drivers.css
  - .changeset/*.md ("@hav/web" 등급은 사용자 확인 · 제안 patch)
- test
  - fx-drivers-layout.test.ts · fx-drivers-view.test.ts · fx-drivers-label.test.ts (막대 카드 달 범위 · 값 글자 · 점선 자리)
  - storybook currencies 함께 보는 지표 스토리 (592 · 768 · 1024 · 1440 · 1600 세로 정렬 1px · 겹침 · 넘침 · 카드 높이 · 휴대폰 · 선 카드 그대로)

## 위험
- 막대 카드만 칸 수가 달라져 네 카드 함께 쓰는 고른 달이 어긋남 → 첫 달 같음 · 인덱스 그대로 · 범위 밖은 말풍선 없음 · 테스트
- 양수 값 글자가 칸 위로 나가 설명 줄과 겹침 → 스토리 겹침 검사

## 검증 계획
- 작업 종류: 크기 · 위치 ② · 동작(누름 위치) ③ 일부 → 세로 정렬 · 누름 위치 검사
- 로컬: 고친 테스트 · 스토리 · typecheck · lint · 전체는 CI

## 계획과 달라진 점
