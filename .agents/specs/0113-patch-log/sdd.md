# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- 공용 tasks 모듈에서 PR 제목의 "패치(보안|버그)" 형식을 골라내는 함수 추가
- 작업실 본문에 패치 내역 컴포넌트 추가

## 파일 계획
- packages/shared/src/tasks.ts · tasks.test.ts
- apps/web/src/features/log/patch-log.tsx · log-body.tsx
- docs/domain/build-log.md
- .agents/specs/0113-patch-log/**

## 위험
- PR 제목 형식이 다르면 내역에서 빠짐

## 검증 계획
- tasks.test.ts 로 제목 해석 확인
- 빈 상태 · 내역 상태 화면 확인

## 계획과 달라진 점
- 기록 없음
