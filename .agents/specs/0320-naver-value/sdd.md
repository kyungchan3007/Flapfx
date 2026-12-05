# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- apps/web/src/shared/site.ts 의 상수 값만 교체
- 머지 → main fast-forward → 배포 뒤 lead 가 운영 HTML 확인

## 파일 계획
- apps/web/src/shared/site.ts (builder)
- .agents/specs/0320-naver-value/**
- .agents/orchestration/TASKS.md

## 위험
- 기록 없음

## 검증 계획
- CI 에서 `bash .agents/checks.sh` PASS
- 운영 HTML 에서 meta 태그 확인

## 계획과 달라진 점
- 기록 없음
