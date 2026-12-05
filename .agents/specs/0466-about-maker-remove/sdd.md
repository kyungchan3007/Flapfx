# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- criteria.ts 의 `ABOUT_CARDS` 에서 maker 카드 삭제
- 남는 링크 코드 · 주석 정리

## 파일 계획
- .changeset/*.md
- apps/web/src/features/about/**
- apps/web/src/checks/**
- apps/web/e2e/**
- .agents/specs/0466-about-maker-remove/**
- .agents/orchestration/TASKS.md

## 위험
- 링크 하나 줄어듦 외 카드 목록 구조 · 제목 단계 변화 없음

## 검증 계획
- 새 테스트 없음 (문구 변경)
- 카드 수 기대값 8 → 7 · 작업실 링크 e2e 삭제

## 계획과 달라진 점
- .changeset/about-maker-remove.md: 운영 화면 글이 바뀌어 변경 기록 추가
- no-photos.spec 의 카드 수 기대값도 8 → 7
