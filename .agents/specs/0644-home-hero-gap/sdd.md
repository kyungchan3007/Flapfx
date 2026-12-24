# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 639px 이하(`@variant max-sm`)에서만 안내판 장을 줄임. 카드 장과 캐러셀은 건드리지 않음
- 안내판 장의 목표 높이 = 카드 장 내용 끝 + 20px 이하
  - 270: 858 · 320 ~ 390: 691 · 430: 642 · 639: 592 (2026-12-24 자료로 잰 값 · 고정 높이로 박지 않음)
- 줄이는 순서
  1. 줄마다 글자판과 도시 이름을 위아래 → 옆으로 놓음 (줄 67px → 40px 안팎) · 줄 사이 6 → 4px · 글자판 조금 작게
  2. 글 · 안내판 · 단추 사이 24 → 16px
  3. 480 ~ 639px 은 카드 장이 더 짧음 → 단추 두 개를 제목 오른쪽 빈 곳에 놓는 식으로 한 단을 줄임. 다른 방법이 나으면 builder 가 정하고 여기에 적음
- 제목 · 설명의 크기와 시작 높이는 카드 장과 같게 유지 (작업 0490 · 0492)
- 높이를 숫자로 고정하거나 잘라내지 않음

## 구현에서 정한 것
- 320 ~ 639px 은 안내판 줄을 옆으로 눕힘 (줄 67 → 최소 32px · 카드 장이 더 길면 남는 만큼 40px 까지 커짐). 금액 단위도 옆에 붙임. 319px 이하는 위아래를 두고 글자판 높이만 줄임
- 480 ~ 639px 은 단추를 옮기지 않고 판 위아래 여백만 14 · 12 → 10 · 8px 로 줄여 기준 안에 들어옴
- 2026-12-24 자료로 잰 빈칸: 270=22 · 320=28 · 360 ~ 480=20 · 519 ~ 639=25px

## 파일 계획
- .agents/specs/0644-home-hero-gap/**
- apps/web/src/features/home/dec-sea/sea-board.css
- apps/web/src/features/home/dec-sea/sea-board.tsx
- apps/web/src/features/home/dec-sea/sea-board-hero.tsx
- storybook/web/stories/home/title.stories.tsx
- storybook/web/stories/home/fold.stories.tsx
- storybook/web/stories/home/carousel.stories.tsx

## 계획 밖 변경 이유
- storybook/web/stories/home/default-hero.stories.tsx: 12-31 뒤 기본 장만 나올 때의 빈칸 확인을 이미 기본 장을 띄우는 이 파일에 둠
- storybook/web/stories/home/pick.stories.tsx: CI 시간 초과(15초)라 순서 스토리를 세 순서 → 두 순서씩 12개로 나눔 · 확인 범위(24가지 순서) 그대로

## 위험
- 안내판은 장 폭(container) 기준 · 휴대폰 조건은 화면 폭 기준이라 둘이 겹침 → 640 ~ 899 의 안내판이 바뀌지 않는지 확인
- 금액이 긴 통화(동 · 루피아)와 "싱가포르 달러" 줄이 좁은 폭에서 겹칠 수 있음
- 12-31 뒤에는 안내판 장이 없음 → 기본 장만으로도 빈칸 없음을 확인

## 검증 계획
- 작업 종류: 크기 · 간격 + 사용자가 붙인 새 조건(빈칸 크기) → 기능 테스트 하나 이상
- 테스트 위치: 스토리북 스토리 (270 · 390 · 639 빈칸 · 높이 같음) · 기준 높이 @design(HeroGrows390) 값 갱신
- 변경 기록(.changeset): 새로 만들지 않음. 아직 운영에 나가지 않은 0642 minor 의 일부라 그 줄에 포함

## 허점
- 0642 에서 "가장 긴 장이 높이를 정함"만 적고 가장 긴 장을 줄이는 일을 빠뜨림
