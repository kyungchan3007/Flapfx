# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 체험판 원본(`.tmp/unslop-1121/mock/out23/index.html`)의 구조 · 치수 · 색 · 움직임을 기준으로 세로 노선 부품 신설
- 펼침 상태와 비행기 위치는 화면 상태(hooks) · 비행기는 transform 이동 · 움직임 줄이기면 바로 이동
- 기존 비행기 표시 · 글자판 · 색 토큰 · 국기 부품 · 글자 11단계 · 모서리 단계 재사용
- 줄은 button + aria-expanded · 높이 44px 이상 · 스크립트 없이도 일곱 줄 이름 · 값 표시

## 파일 계획
- apps/web/src/features/travel-price/** (price-route · 새 세로 노선 부품 · lib · hooks · css)
- packages/ui/src/** (비행기 표시 · 글자판 등 공용 부품에 세로 방향이 필요하면)
- apps/web/e2e/** · **/*.test.ts(x) · .agents/e2e-map.json (test)
- .agents/specs/0283-prices-route-mobile/** · .agents/orchestration/TASKS.md

## 위험
- 경계 폭(760 근처)에서 세로 · 가로 노선이 겹치거나 둘 다 사라질 가능성
- 펼침 움직임으로 아래 요소 밀림

## 검증 계획
- 새 e2e prices-route-mobile: 390 에서 일곱 줄 보임 · 처음 첫 정거장 펼침 · 하나만 펼침 · 다시 누르면 접힘 · 키보드(Enter · 스페이스 · aria-expanded) · 줄 44px 이상 · 비행기 이동 · 막대 길이 값 ÷ 120 · 스크립트 없이 일곱 줄 · 경계 759 세로 / 761 가로
- 옛 가로 노선 검사는 넓은 화면만으로 조정

## 계획과 달라진 점
- apps/web/src/app/globals.css 수정: 펼침 움직임 키프레임(route-rise) 하나 추가(키프레임 정의가 이 파일에 모여 있음)
- 허점: 0268 ~ 0282 에서 lead 가 builder 지시에 확인 일을 붙여 이중 확인 발생 · 0283 부터 builder 는 구현 · 푸시만
