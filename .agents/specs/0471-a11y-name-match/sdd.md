# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- axe 는 aria-hidden 이어도 보이는 글을 이름에서 찾고 이웃 요소 글을 공백 없이 붙여 읽음 → 요소 사이에 공백 글자 노드
- 홈 게이지 눈금 글은 CSS `::before` 로 (글자 노드 아님)
- 통화 목록 줄: aria-label 대신 내용 + 끝 sr-only · 국기 aria-hidden
- 좁은 화면 도시 더 보기: 보이는 "+N" 으로 시작하는 이름
- 홈 통화 줄은 접힌 알약 상태에서 글이 숨어 aria-label 유지
- aria-label 은 내용으로 안 될 때만

## 파일 계획
- apps/web/src/features/home/**
- apps/web/src/features/currencies/**
- apps/web/src/features/prices/**
- apps/web/src/features/flights/**
- apps/web/src/shared/**
- packages/ui/src/**
- apps/web/e2e/**
- apps/web/e2e-responsive/**
- .agents/e2e-map.json
- .changeset/*.md
- .agents/specs/0471-a11y-name-match/**
- .agents/orchestration/TASKS.md

## 위험
- 폭마다 보이는 글이 달라 한 이름으로 못 맞추는 곳
- 파일 10개 초과: 부품 6종 · 이름 함수 · 테스트가 함께 바뀜 · 계약 · 화면 변화 없어 Quick 유지

## 검증 계획
- 6종 이름 단위 · e2e
- axe 이름 불일치 검사 (4페이지 × 375 · 1280)
- 높이 · 위치를 320 · 375 · 768 · 1280 에서 미리보기와 비교
- 안 본 것: 낭독기로 듣기 · 브랜치 미리보기 axe

## 계획과 달라진 점
- apps/web/e2e/flights-chips.spec.ts: 동남아 묶음 검사가 그날 받은 공항 자료에 기대어 낡음 · 자료에 기대지 않게 고침 (이 작업과 무관 · main PR e2e 대비)
