# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 390px 실제 크기 측정으로 대상 확정 뒤, 덧칸(`::before` · `::after`) 등으로 눌리는 영역만 확장
- 공용 부품(packages/ui)을 고쳐 여러 화면에 적용되므로 평소 PR(design 라벨 없음)
- 범례 탭 3개: 휴대폰 폭에서만 줄 사이 12px · 가로 간격은 겹치지 않으면 그대로
- 44px 조건은 사용자가 정한 조건이라 기능 테스트(e2e `tap-44.spec.ts`)로 확인

## 파일 계획
- packages/ui/src/** (로고 · 메뉴 버튼 · 칩 · 단추 부품 · tokens.css · 공용 유틸 클래스)
- apps/web/src/shared/** (메뉴 · 머리)
- apps/web/src/app/globals.css
- apps/web/src/features/home/**
- apps/web/src/features/travel-price/** (여행 타이밍 · 여행 물가 · flights-graph.tsx 범례 탭)
- apps/web/src/features/currencies/**
- apps/web/e2e/** · apps/web/src/**/*.test.ts(x) · .agents/e2e-map.json (test)
- .agents/specs/0268-tap-44/** · .agents/orchestration/TASKS.md

## 위험
- 칩 줄 사이가 좁은 곳은 넓힌 영역끼리 겹칠 수 있음
- 기하 측정 e2e 의 오탐(스크롤 중 좌표 비교 등)

## 검증 계획
- e2e: 390px 에서 대상 영역 44px 이상 · 겹침 없음 · 보이는 크기 그대로
- CI 에서 `bash .agents/checks.sh` PASS

## 계획과 달라진 점
- 범례 탭 3개: 한때 이번 작업에서 뺐다가 사용자 결정으로 줄 사이 4px 늘려 포함
- 새 e2e 의 첫 두 CI 가 측정 방식 오탐으로 실패, 한 번에 읽고 계산된 상자로 재는 방식으로 수정
