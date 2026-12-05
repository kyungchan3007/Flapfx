# 0472 패치(버그): 인트로 로딩 화면 가운데 가로선 제거 (Quick · #606)

작업 의도: [prd.md](prd.md) · [sdd.md](sdd.md)

## 고칠 것
- `intro-loading.tsx` 위쪽 바탕 장의 `border-b border-line/60` 만 지움
- 바탕 두 장 · 열림 모션 · 안내판 · 높이 · 위치 그대로

## 파일 계획
- apps/web/src/features/intro/loading/intro-loading.tsx
- apps/web/e2e/**
- .changeset/*.md
- .agents/specs/0472-intro-line/**
- .agents/orchestration/TASKS.md

## 확인 (test · #348 ② 새 테스트 없음)
- 기존 인트로 테스트 통과
- 이 브랜치 미리보기 인트로 로딩 가로선 없음 (375 · 1280 스크린샷)
- 높이 · 위치 변화 없음

## 확인 기록 (test · b5e0dd97)
- 브랜치 미리보기 로딩 화면 가로선 없음 · 층 · 위 · 아래 장 · 안내판 위치 · 크기 전후 같음 · 인트로 단위 152 · typecheck
- 375 는 인트로가 안 뜸(폭 700 초과에서만) → 768 · 1280 으로 확인 · 스크린샷 .tmp/intro-line/shots/
