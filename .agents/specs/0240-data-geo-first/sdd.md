# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- data 는 공개 API · 공개 페이지 · GitHub Actions 기록만 사용
- geo 이미지는 세로 4:5 1080×1350 · 사진 없음 · 그날 숫자 하나 크게

## 파일 계획
- docs/data-health.md
- docs/marketing/2026-11-20/**
- .agents/specs/0240-data-geo-first/**
- apps/web/src/shared/old-name.test.ts
- apps/web/src/shared/site-name.test.ts

## 위험
- 한글 파일 이름이 저장소 검사 테스트에서 문제를 일으킬 수 있음

## 검증 계획
- 게이트 · CI

## 계획과 달라진 점
- old-name.test.ts · site-name.test.ts 수정: `git ls-files` 가 한글 파일 이름을 따옴표 · 8진수로 감싸 CI 실패 · 날짜별 한글 파일이 계속 생기므로 테스트를 고침 (test 몫)
