# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- price-route 부품 · lib/price-route.ts · hooks/use-price-route.ts (스크롤 진행 · 카드 숫자 · 글자판 넘김)
- 노선과 세 칸 목록을 같은 Suspense 안에 두어 거른 목록을 따름
- 서버 그림 · 움직임 줄이기 · JS 꺼짐은 정적 노선 · hydrate 뒤 움직이는 노선

## 파일 계획
- apps/web/src/features/travel-price/components/price-ruler.tsx · price-page.tsx · price-view.tsx (자 자리 바꾸기)
- apps/web/src/features/travel-price/components/price-route*.tsx (새) · lib/price-route.ts (새) · hooks(새)
- apps/web/src/app/globals.css (필요하면 · 서버 그림 조건 CSS)
- 테스트(test): lib/*.test.ts · apps/web/src/shared/prices-route.test.ts · apps/web/e2e/prices-route.spec.ts · 정적 자를 기대하던 옛 테스트 보정
- .agents/specs/0230-prices-route/**

## 위험
- 낮은 창에서는 높이 구간별로 크기 · 여백만 줄여 맞춤 (구간 값은 어림 · 실측은 test)
- hydrate 전에는 움직이는 카드 자리가 빔
- 휴대폰은 자가 화면보다 넓어 가장자리 정거장이 잘 안 보일 수 있음 (시안 방식)

## 검증 계획
- 단위 · e2e(prices-route) · 정적 자를 기대하던 옛 테스트 보정 · 미리보기 (test 담당)

## 계획과 달라진 점
- price-ruler.tsx 삭제: 노선이 자리를 대신해 쓰는 곳이 없음 (lead 결정 · RulerChart · lib/ruler.ts 는 남김)
- price-page.tsx · price-view.tsx 구조 변경 (같은 Suspense · fallback 도 같은 모양)
- 정적 노선과 움직이는 노선을 한 화면에 같이 두지 않음 (test 검사 조건)
