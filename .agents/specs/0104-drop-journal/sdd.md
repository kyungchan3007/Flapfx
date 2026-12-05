# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- log 기능 폴더에서 일지 관련 컴포넌트 · 읽기 코드 · 테스트 삭제
- 페이지에서 칸 제거 · e2e 의 일지 확인 제거 · 도메인 문서 갱신

## 파일 계획
- apps/web/src/features/log/**
- apps/web/src/app/log/page.tsx
- apps/web/e2e/features.spec.ts
- docs/domain/build-log.md
- .agents/specs/0104-drop-journal/**

## 위험
- 사용자에게 보이는 큰 칸을 넣고 빼는 과정에서 알림이 늦음

## 검증 계획
- 로컬 빌드 결과에 일지 칸 없음 확인 · e2e
- bash .agents/checks.sh

## 계획과 달라진 점
- 기록 없음
