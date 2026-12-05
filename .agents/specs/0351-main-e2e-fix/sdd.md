# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 실패마다 시안과 커밋을 대조해 의도된 변경(test) · 코드 원인(builder)으로 판정.
- currency-switch:207 · 224: 의도된 변경(0345 한 줄 답으로 1년 평균 줄이 첫 화면 아래) → 테스트가 그 줄을 화면에 넣고 비교.
- home-redesign:253: 의도된 변경(0347 로 칩 · 검색 칸이 신호 줄 위) → 위치 기대 고침.
- tap-44:61 /prices: 0344 와 무관한 자료 의존('보통' 핀은 원래 32px) → 28 또는 32 허용.
- verdict-lines:26: 코드 원인(0345 질문 답이 0298 에서 지운 판정 설명 문장을 다시 씀) → 판정 줄 말로 고침.
- home.spec:7: 코드 원인(0347 이 낮은 화면에서 제목 위 라벨을 숨김 · 라벨 유지라는 사용자 결정과 충돌) → 라벨 유지 · 다른 여백 축소.
- 어드민: 묶음 전(58a3381f)부터 깨짐 · 원인은 0326 의 어드민 열쇠 요구로 빌드 때 /geo 가 HTTP 401 → 범위 밖으로 알림.

## 파일 계획
- apps/web/e2e/** · apps/admin/e2e/** (test)
- apps/web/src/features/{home,currencies,prices}/** · apps/admin/src/** (builder · 코드가 원인일 때만)
- .agents/specs/0351-main-e2e-fix/** · .agents/orchestration/TASKS.md

## 위험
- 의도된 변경 판정이 틀리면 버그를 테스트 수정으로 덮게 됨.

## 검증 계획
- 고친 spec 로컬 실행 · develop 머지 뒤 #409 전체 e2e.

## 계획과 달라진 점
- 누르는 자리 44px 위반 두 곳(0344 price-band-link · 0345 faq-link)을 추가로 찾아 고치고 테스트 대상에 넣음.
- develop PR 은 e2e 가 없고 로컬은 바꾼 spec 만 돌려, 기존 spec 이 깨진 것을 main PR 에서야 앎 · 하네스 후보로 제안.
