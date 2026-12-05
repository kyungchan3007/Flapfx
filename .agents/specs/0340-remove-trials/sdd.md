# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 시행착오 칸 폴더(features/how/trials) 통째 삭제
- how-page.tsx 에서 칸 호출 제거 · 남는 스타일 정리

## 파일 계획
- apps/admin/src/features/how/trials/** (삭제)
- apps/admin/src/features/how/how-page.tsx · apps/admin/src/features/how/how.css
- apps/admin/e2e/admin.spec.ts
- .agents/specs/0340-remove-trials/**

## 위험
- 시행착오 칸을 확인하던 기존 e2e 실패 가능: 같은 작업에서 맞춤

## 검증 계획
- 어드민 e2e: /how 에 시행착오 칸 없음 확인
- CI gate

## 계획과 달라진 점
- 기록 없음
