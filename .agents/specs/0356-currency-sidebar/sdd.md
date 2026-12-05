# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 버튼은 0355 의 테두리 버튼 공통 규칙을 따름(두 곳 이상 쓰는 버튼은 공통).
- 모션 A 는 시안 코드(.tmp/sian-retention/index.html 의 m10- · show() · hide())를 기준으로: 0.7초 · cubic-bezier(.7,0,.25,1) · 버튼 글 0.16초에 사라짐 · 국기가 곡선으로 제 줄로 · 펼쳐진 뒤 줄이 차례로 · 닫을 때 반대 + 버튼 살짝 튐 · 고른 통화가 아래쪽이면 미리 내려 둠.
- 스크롤 1: 열린 동안 페이지 스크롤 잠금(스크롤바 자리로 옆 밀림 없음) · 목록 overscroll-behavior contain · 닫으면 원래 위치.
- 상태 · 움직임은 커스텀 훅, tsx 는 그리기만.
- 작업 종류 ③: 요구마다 기능 테스트 · 움직임 시작과 끝 모양은 @design.

## 파일 계획
- apps/web/src/features/currencies/** (버튼 · 사이드바 · 훅)
- packages/ui/src/components/** (공통 버튼 변형 · 사이드바 · 시트가 공통이면)
- .changeset/*.md
- *.test.ts · apps/web/e2e/** · .agents/e2e-map.json (test)
- .agents/specs/0356-currency-sidebar/** · .agents/orchestration/TASKS.md

## 위험
- 스크롤 잠금이 풀리지 않거나 위치가 바뀌면 페이지가 멈춘 것처럼 보임.
- 통화 상세에 걸린 기존 e2e(통화 바꾸기 전환)가 깨질 수 있음.

## 검증 계획
- 단위 · e2e: 버튼 정렬 · 국기 기본과 고른 뒤 · 사이드바 목록 순서 · 검색 · 통화 줄 전환 · 스크롤 잠금 · 포커스 · Esc · 움직임 줄이기.
- /currencies 기존 e2e 로컬 확인 · CI gate.

## 계획과 달라진 점
- 환전 카드(sticky)가 스크롤하면 버튼을 덮어, Converter 만 감싸는 칸 안에서만 따라오게 바꿈 · 따라오는 범위가 약 100px 줄어듦(사용자에게 알림).
- 버튼 양끝 기준은 안쪽 흰 면이 아니라 바깥 카드(converter-card) · 사용자 지적 반영.
