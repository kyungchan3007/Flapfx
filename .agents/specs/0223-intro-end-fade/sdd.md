# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 로고 목표 위치는 실제 메뉴 로고 자리(getBoundingClientRect)
- 파랑은 메뉴 띠와 같은 토큰(cheap)
- use-intro 의 photo · target 부분과 window-transition 의 사진 단계 정리
- e2e 는 가짜 API 빌드로 실행

## 파일 계획
- apps/web/src/features/intro/**
- apps/web/src/shared/intro-*.test.ts · apps/web/src/shared/*.test.ts (인트로 소스 검사 갱신)
- apps/web/e2e/intro*.spec.ts · apps/web/e2e/** (인트로 관련)
- .agents/orchestration/TASKS.md · .agents/specs/0223-intro-end-fade/**

## 위험
- 끝 장면은 3D 비행기를 따로 날리지 않고 이륙 장면 위에 파랑 면을 덮어 시안과 모양이 다를 수 있음: 사용자 눈 확인 필요
- 웹킷(사파리) 확인 못 함

## 검증 계획
- 인트로 e2e (끝까지 · 건너뛰기 · 움직임 줄이기 · 새 끝 장면) · 미리보기

## 계획과 달라진 점
- font-readability.test.ts: 끝 장면 로고 파일을 큰 글씨 허용 목록에 추가
- 3D 장면의 zoomIn 코드는 켜지 않지만 남김 (0222 에서 정리)
