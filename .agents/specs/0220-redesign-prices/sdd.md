# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 0216 부품 사용 · 시안은 사이트 부품 · 토큰으로
- 물가 자 계산은 lib/ruler.ts · 그림은 공통 2D 부품 RulerChart (시안 F)
- e2e 는 가짜 API 빌드로 실행 (운영 D1 읽기 0)

## 파일 계획
- apps/web/src/features/travel-price/components/price-page.tsx · price-view.tsx · prices-header.tsx · price-bands.tsx · price-bands.test.ts · budget-planner.tsx
- apps/web/src/features/travel-price/lib/** (필요하면)
- apps/web/src/shared/*.test.ts (prices 소스 검사 갱신)
- apps/web/e2e/prices*.spec.ts · apps/web/e2e/** (prices 관련)
- .agents/orchestration/TASKS.md · .agents/specs/0220-redesign-prices/**

## 위험
- 자의 이름표가 값이 몰린 나라끼리 겹칠 수 있음
- 긴 나라 이름이면 큰 제목이 3~4줄
- 가짜 자료 한계로 일부 e2e(유로 거르기 등)는 실제 자료 미리보기에서 확인 필요
- 웹킷(사파리) 확인 못 함

## 검증 계획
- 단위 · e2e(가짜 API 빌드) 세 폭 · 미리보기

## 계획과 달라진 점
- price-ruler.tsx · ruler.ts 새 파일 · 옛 /prices 를 전제한 소스 검사 · e2e 기대값 갱신
- 흰 바탕 결정: 0216 의 커밋 넷을 가져옴 (lead 지시)
- 사용자 지적: 넓은 화면 제목을 왼쪽 칼럼 세 줄로 · 예산 카드 위치 · 크기를 시안 B 값에 맞춤
- "나라 더 보기"를 닫혀 있을 때 밑줄 글자 링크로 (시안 모양)
- 휴대폰 자 라벨 겹침: 겹치는 라벨을 한 줄 더 떨어뜨리고 자 높이를 키움 (lead 지시)
- 그래프 2D: 자 그림을 공통 부품 RulerChart 로 교체
