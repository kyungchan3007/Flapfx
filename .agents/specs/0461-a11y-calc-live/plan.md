# 0461 접근성 2차 PR 2: 계산기 오류 연결 · 결과 알림 요약 (Quick)

작업 의도: [prd.md](prd.md) · [sdd.md](sdd.md) · Refs #551 · 앞: 0460(#589) · 뒤: 0462(빈 구역 · 검색 연결)

## 고칠 것
- 잘못된 값이면 그 입력칸(`#price` · `#shipping` · `#duty`)에 `aria-invalid="true"` + 오류 글 id 를 `aria-describedby` 로 (더한 물건 칸은 이미 aria-invalid 있음 · 설명 연결 확인)
- `calc-result` 의 `aria-live` 빼고, 요약 한 줄만 담는 숨은 알림 영역(`sr-only` · `aria-live="polite"` · `aria-atomic="true"`) · 값 없으면 숫자 지어내지 않음 · 오류면 오류 글
- 요약 글 만들기는 `calc-copy.ts` 같은 순수 함수 · 상태는 `use-calc-form.ts` · tsx 에 로직 없음
- 보이는 화면 · 카드 높이 그대로

## 파일 계획
- apps/web/src/features/import-calc/**
- apps/web/e2e/**
- .agents/e2e-map.json
- .changeset/*.md
- .agents/specs/0461-a11y-calc-live/**
- .agents/orchestration/TASKS.md

## 확인 (test)
- 단위: 요약 한 줄 함수(정상 · 면세 · 오류 · 빈 값)
- e2e 또는 단위: 잘못된 값 → aria-invalid · describedby 가 보이는 오류 글을 가리킴 · 알림 영역 한 줄 · 결과 카드에 aria-live 없음 · 높이 그대로

## 확인 기록 (test · d6c35ed8)
- 구현 전 단위 6 · e2e 6 FAIL → 구현 뒤 계산기 단위 86 · calc-redesign.spec 29 통과 1 skip
- 안 본 것: 실제 낭독기 · 다른 calc spec (CI)
