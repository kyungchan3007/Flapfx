# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 0216 부품 사용 · import-calc 안에서 재구성
- 과세환율 작은 글자판은 customs-board.tsx (움직임 없음 · 0208 높이 검사 유지)
- 수입물가 그래프는 공통 2D 부품 LineChart (시안 F)
- e2e 는 가짜 API 빌드로 여러 폭 실행

## 파일 계획
- apps/web/src/features/import-calc/**
- apps/web/src/shared/*.test.ts (calc 소스 검사 갱신)
- apps/web/e2e/calc*.spec.ts · apps/web/e2e/pages.spec.ts (calc 부분)
- .agents/orchestration/TASKS.md · .agents/specs/0221-redesign-calc/**

## 위험
- 세관 꼬리표가 예전보다 길어 최소 높이를 올림 · 좁은 폭에서 상태별 높이가 달라질 수 있음
- 다른 새 디자인 브랜치와 같은 테스트 줄(파랑 면 예외)에서 충돌
- 웹킷(사파리) 확인 못 함

## 검증 계획
- 단위 · e2e(가짜 API 빌드 · 360 ~ 1280 여러 폭) · 미리보기

## 계획과 달라진 점
- 사용자 결정: 머리를 메뉴와 이어지는 파랑 면으로 · 카드가 경계에 걸침
- 사용자 지적: 보내는 곳을 드롭다운에서 두 줄 라디오 선택지로 (계획의 "지금 그대로"가 틀렸음) · 공용 입력 칸을 옅은 선 모양으로 (여행 물가 · 통화 검색도 함께 바뀜) · 휴대폰 제목 간격 · 숫자 카드 휴대폰 두 칸
- 사용자 지적: 큰 제목 한 줄 · 한도 초과 문구 한 줄만 사용자 결정 문구로 변경
- 좁은 폭 결과 카드 높이를 폭 구간별 최소 높이로 고정 (대가: 짧은 상태에서 카드 아래 빈칸)
- use-count-up.ts 에서 formatCount 를 함께 내보냄 (웹 쪽이 ui lib 을 직접 못 가져옴)
