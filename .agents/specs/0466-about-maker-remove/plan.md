# 0466 /about "누가 만드나요" 카드 삭제 (Quick · 문구 수정)

작업 의도: [prd.md](prd.md) · [sdd.md](sdd.md) · 시안 `.tmp/about-maker-mock/mock-w1440.png` · w390

## 고칠 것
- `ABOUT_CARDS` 에서 `id: "maker"` 삭제 (8 → 7)
- 이 카드에만 쓰인 링크 처리 · 주석 정리
- 배치 · 다른 카드 문구 · 순서 그대로

## 계획 밖 변경 이유
- .changeset/about-maker-remove.md: 운영 화면 글이 바뀌어 변경 기록 필요(.changeset/README.md)

## 파일 계획
- .changeset/*.md
- apps/web/src/features/about/**
- apps/web/src/checks/**
- apps/web/e2e/**
- .agents/specs/0466-about-maker-remove/**
- .agents/orchestration/TASKS.md

## 확인 (test · #348 ① 새 테스트 없음)
- 기존 기대값만: criteria.test · no-photos.test · pages-redesign.test (8 → 7) · pages.spec 작업실 링크 테스트 삭제

## 확인 기록 (test · 5411c485)
- web 단위 1188 · typecheck · lint · 빌드 통과 · 고친 e2e(pages · no-photos) 69 통과 · no-photos.spec 카드 수도 8 → 7
