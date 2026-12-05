# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 홈 hero 에 안내 문장 추가 · 검색 칸을 칩 줄과 함께 신호 줄 위로 옮김.
- 나라 → 페이지 주소는 공용 도메인 함수로.
- hero-section.tsx 주석의 노트북 높이 구간마다 여백 재조정.
- 작업 종류 ③(문구 · 동작 · 첫 화면 조건): 요구마다 기능 테스트.

## 파일 계획
- apps/web/src/features/home/**
- packages/shared/src/domain/** (나라 → 페이지 주소가 필요하면)
- .changeset/*.md
- *.test.ts · apps/web/e2e/** · apps/web/e2e-responsive/** · .agents/e2e-map.json (test)
- .agents/specs/0347-home-guide/** · .agents/orchestration/TASKS.md

## 위험
- 안내 문장이 늘어 낮은 화면에서 탑승권 카드가 첫 화면 밖으로 밀릴 수 있음.

## 검증 계획
- 단위 · e2e: 안내 문장 · 자리표시 글 · 검색 후 나라 링크 · 높이 구간별 첫 화면 포함.
- CI gate.

## 계획과 달라진 점
- src/checks/role-boundary.test.ts 앱 공통 폴더 허용 목록에 trip/trip-copy.ts 추가(test).
- 휴대폰 360 폭은 안내 문장이 세 줄이라 첫 화면(800 높이)에서 칩 일부가 아래로 내려감 · 노트북 높이 규칙 밖이라 그대로 둠(lead 판단).
