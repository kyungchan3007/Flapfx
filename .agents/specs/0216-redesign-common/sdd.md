# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- packages/ui 에 motion 부품(count-up · slide-in) · 훅(use-count-up · use-in-view-once) · 카운트업 순수 함수
- 카운트업은 최종 값 근처에서 약 1초 · tabular-nums · 진행 비율을 훅으로 꺼내 다른 움직임과 맞춤
- 들어오기는 ease-out 약 0.7초 · 첫 그림에서 숨기지 않음
- 기준 문서: 로컬 .tmp/redesign-1118 의 결정 문서와 시안 (그대로 옮기지 않고 사이트 부품 · 토큰으로)
- 0217~0221 은 이 브랜치 위에서 시작 · 머지는 한꺼번에

## 파일 계획
- packages/ui/src/components/layout/nav-bar.tsx
- packages/ui/src/components/data/flap-board.tsx · flap-rows.tsx (필요하면)
- packages/ui/src/components/motion/** (count-up · slide-in 새 부품)
- packages/ui/src/hooks/** (use-count-up · use-in-view-once 같은 훅)
- packages/ui/src/lib/** (카운트업 값 계산 순수 함수 + 단위 테스트)
- packages/ui/src/tokens.css (메뉴 띠 · 글자판에 새 색이 필요할 때만)
- apps/web/src/shared/site-nav.tsx
- apps/web/src/app/design/page.tsx (부품 견본 페이지에 새 부품 추가)
- apps/web/e2e/** (메뉴 · 로고 · 움직임 줄이기 검사)
- .agents/orchestration/TASKS.md
- .agents/specs/0216-redesign-common/**

## 위험
- 웹킷(사파리) 확인 못 함: 사파리에서도 지원되는 기능(el.animate · requestAnimationFrame)만 사용
- 첫 화면 숫자는 서버 최종 값이 한 프레임 보인 뒤 카운트업이 시작됨
- 글자판 칸 색 토큰이 인트로 글자판에도 함께 적용됨
- 2D 그래프 글자 폭은 서버에서 못 재 어림값 사용: 휴대폰에서 몇 px 어긋날 수 있음

## 검증 계획
- 단위(카운트업 값 · 대비) · e2e(메뉴 · 로고 · 움직임 줄이기) · 미리보기 1280 · 390

## 계획과 달라진 점
- font-pretendard.test.ts: 로고만 자간 -0.05em 허용
- redesign-foundation.test.ts: 메뉴 띠 바탕 기대값을 파랑 면으로
- 2D 그래프 공통 부품(line-chart.ts · use-chart-timeline.ts · line-chart.tsx)을 이 작업에 합침 (시안 F · 외부 라이브러리 없음)
- 국기 부품은 className 으로 크기를 받아 변경 없이 재사용 가능 확인
