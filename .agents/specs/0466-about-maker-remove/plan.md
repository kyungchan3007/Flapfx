# 0466 /about "누가 만드나요" 카드 삭제 (Quick · 문구 수정)

요청: [request.md](request.md) · 시안 `.tmp/about-maker-mock/mock-w1440.png` · w390

## 고칠 것
- `ABOUT_CARDS` 에서 `id: "maker"` 삭제 (8 → 7)
- 이 카드에만 쓰인 링크 처리 · 주석 정리
- 배치 · 다른 카드 문구 · 순서 그대로

## 파일 계획
- apps/web/src/features/about/**
- apps/web/src/checks/**
- apps/web/e2e/**
- .agents/specs/0466-about-maker-remove/**
- .agents/orchestration/TASKS.md

## 확인 (test · #348 ① 새 테스트 없음)
- 기존 기대값만: criteria.test · no-photos.test · pages-redesign.test (8 → 7) · pages.spec 작업실 링크 테스트 삭제
