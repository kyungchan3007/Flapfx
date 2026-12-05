# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `.rt[data-variant="fixed"]` 선택자만 수정, 값은 띠 전용 토큰(--hav-ticker-*)으로
- 바탕 rgba(24,36,100,.18) + 뒤 흐림 유지 · 윗선 1px 옅은 남색 · 옅은 그림자 · 글자 그림자 제거
- 높이 40px(휴대폰 38px, safe-area 포함) · 아래 여백(spacer)도 같은 값
- 라벨 12px 남색 · 통화 이름 12.5px · 금액 13px 굵게 흰색 · 국기 85%
- 신호 알약: 낮음 초록 · 보통 회색 · 높음 빨강 계열 글자 · 바탕 쌍

## 파일 계획
- builder: apps/web/src/shared/ticker/ticker.css · packages/ui/src/tokens.css(--hav-ticker-* 띠 전용 토큰만) · 필요하면 apps/web/src/shared/ticker/rate-ticker.tsx(신호 알약 표시용 속성만)
- test: apps/web/e2e/rate-ticker.spec.ts(바닥 띠 검사 추가) · 필요하면 ticker 단위 테스트
- .agents/specs/0400-ticker-style/** · .agents/orchestration/TASKS.md

## 위험
- 흰 금액이 밝은 본문 위에서 거의 보이지 않는 구간 발생 가능
- 띠 높이 변경 시 아래 여백과 어긋나면 마지막 내용이 가려짐

## 검증 계획
- e2e: 바닥 띠 높이 · 윗선 · 신호 색 세 쌍 상이 · 라벨 테두리 없음 · 12px 이상
- 홈 hero 띠 불변 확인 · 반응형 점검(0398 e2e) · 겹침 · 가로 스크롤 없음
- 글자 대비는 측정값 기록만

## 계획과 달라진 점
- 흰 금액 대비 측정 결과 4.5 미달(최저 약 1.4): 사용자 선택이라 기록만, 바꿀 때는 토큰 --hav-ticker-amount 하나
- 반응형 점검 전체는 develop PR 에 e2e 가 없어 다음 main 전체 e2e 로 미룸
