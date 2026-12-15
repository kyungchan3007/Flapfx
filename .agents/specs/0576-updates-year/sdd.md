# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- updates.ts: date 를 "YYYY-MM-DD" 로 (값은 지금 목록의 월 · 일 + 2026)
- updates-view.ts: dayLabel(date) → "12월 15일" · sortUpdates 는 연도 포함 날짜 글 비교(YYYY-MM-DD 는 글 순서 = 날짜 순서)
- updates-page.tsx: 날짜 칸에 dayLabel(day.date) · 판단 없음
- error.tsx · not-found.tsx: 푸터 앞 문구만 지움
- 변경 기록 .changeset 세 파일 (기존 형식: "@hav/web": 등급 · 한 문장)

## 파일 계획
- apps/web/src/features/updates/updates.ts
- apps/web/src/features/updates/updates-view.ts
- apps/web/src/features/updates/updates-page.tsx
- apps/web/src/app/error.tsx
- apps/web/src/app/not-found.tsx
- .changeset/0576-updates-year.md
- .changeset/0572-calc-result.md
- .changeset/0574-calc-bignum.md
- apps/web/src/features/updates/updates.test.ts
- storybook/web/stories/footer/updates-link.stories.tsx
- storybook/web/stories/updates/updates.stories.tsx
- .agents/specs/0576-updates-year/**

## 계획 밖 변경 이유
- .changeset/0572-calc-result.md · .changeset/0574-calc-bignum.md — 0572 · 0574 에서 빠진 변경 기록을 이 PR 에서 채움 (인계서 보충 5번)
- storybook/web/stories/updates/updates.stories.tsx — 날짜 칸 기대값이 date 글 그대로라 date 모양이 바뀌면 깨짐 → dayLabel(d.date) 로 (test 7b6b518d)

## 위험
- date 모양이 바뀌어 기존 단위 테스트(목록 한 글자씩 비교 · "N월 M일" 정렬)가 깨짐 → test 가 같은 PR 에서 기대값을 고침
- 오류 · 없는 페이지 스토리가 옛 문구를 기대 → test 가 기대값 고침

## 검증 계획
- 작업 종류: 날짜 · 정렬은 숫자 · 동작 → 요구마다 단위 테스트 / 오류 · 없는 페이지 문구 삭제는 문구 → 새 테스트 없음(깨지는 기존 기대값만 고침)
- 테스트 위치: 단위(updates.test.ts · dayLabel · 해 넘김 정렬 · 원본 안 바꿈 · 목록 날짜 연도 포함) / 기존 스토리북 스토리 기대값 수정(updates-link.stories.tsx 의 오류 · 없는 페이지 문구) · e2e 없음 · 따로 만든 Playwright 스크립트 쓰지 않음
- 로컬: 고친 테스트 · 스토리 파일만 · 나머지 CI gate

## 허점
- 인계서가 "읽는 코드 없음"이라 한 테스트 자료가 환경 변수로 읽히고 있었음 → 지우기 전 다시 확인으로 막음
