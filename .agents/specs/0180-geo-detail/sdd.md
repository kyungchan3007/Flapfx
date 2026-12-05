# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 예전 내용은 `git show 4a9d8b2^` 의 geo-report.tsx · geo-page.tsx 에서 가져옴
- 흰 카드 · 공통 토큰 · 밝은 화면만으로 다시 그림
- 자료는 지금 API 응답 그대로 · 값이 없으면 빈 상태 글자 · 지어내지 않음
- 담당: geo 한 명이 테스트까지 (Quick)

## 파일 계획
- .agents/specs/0180-geo-detail/**
- .agents/orchestration/TASKS.md
- apps/web/src/features/geo/**
- apps/web/src/app/geo/**
- apps/web/src/shared/**
- packages/ui/src/components/**
- apps/web/e2e/**

## 위험
- 긴 표가 휴대폰에서 넘칠 수 있음
- 시안에 없는 기존 정보를 지울 때 사용자 확인이 없었던 것이 원인: 같은 실수 재발 주의

## 검증 계획
- 단위 테스트 · Quick 게이트 · 미리보기 375 · 1440 확인

## 계획과 달라진 점
- 같은 PR 에 측정 방법 제목 · 링크 글자 수정 커밋 하나 추가 (사용자 결정)
