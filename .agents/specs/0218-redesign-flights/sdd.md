# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 0216 부품(FlapBoard · CountUp · SlideIn · Flag) 사용 · 시안은 사이트 부품 · 토큰으로 다시 만듦
- 머리 글자판 · 최신 숫자 · 한 줄 띠 계산은 lib/flights-view.ts
- 그래프는 0216 공통 2D 부품 LineChart 로 교체 (시안 F)

## 파일 계획
- apps/web/src/features/travel-price/components/flights-page.tsx · flights-graph.tsx · flights-graph.test.ts
- apps/web/src/features/travel-price/lib/** (가장 싼 달 · 최신 값 계산이 필요하면)
- apps/web/src/shared/*.test.ts (flights 소스 검사 갱신)
- apps/web/e2e/flights*.spec.ts · apps/web/e2e/** (flights 관련)
- .agents/orchestration/TASKS.md · .agents/specs/0218-redesign-flights/**

## 위험
- 0217 과 같은 파일(flap-board · photos 테스트)을 고쳐 합칠 때 충돌
- 웹킷(사파리) 확인 못 함
- 한 줄 띠의 최고 · 최저와 그래프 범위가 드물게 한 달 차이

## 검증 계획
- 단위 · e2e 세 폭 · 빌드 한 번 · 미리보기

## 계획과 달라진 점
- mini-board.tsx 새 파일: 가장 싼 달 작은 글자판 (리뷰 수정 · 움직임 없음)
- flap-board.tsx: 줄 안 이름(흰 글자) · 값(노랑)을 나누는 whiteUntil · 375px 에서 칸 줄어듦
- 사용자 지적: 표 뒤 구간을 옅은 면으로 · 이어서 절취선 끝 동그라미를 없애고 점선만 남김
- 그래프 2D 결정: 3D 비행기와 비행기 출처 줄을 이 페이지에서 뺌 · 옛 그래프 테스트는 test 담당이 새 그래프에 맞게 수정
- 글자판 아래 기준 설명 문장은 넣지 않음: 같은 뜻이 탑승권 오른쪽에 이미 있음
