# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- geo 계약에 질문별 결과 · 저장 기록 필드 추가
- API 요약에서 최근 측정일 결과 · 날짜별 집계 계산
- 화면에 서비스별 접는 표 · 저장 기록 칸 추가

## 파일 계획
- packages/shared/src/contracts/geo.ts
- apps/api/src/features/geo/**
- apps/web/src/features/geo/**
- .agents/specs/0141-geo-ask-view/**

## 위험
- 계약 변경이라 API 배포와 사이트 빌드 순서가 어긋나면 빈 칸

## 검증 계획
- geo API 테스트 · 운영 /geo 확인

## 계획과 달라진 점
- 기록 없음
