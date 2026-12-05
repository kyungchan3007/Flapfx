# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 날짜 폴더 바로 아래 문구.md 는 그대로, 하위 폴더(영문 소문자 · 숫자 · 하이픈 이름)마다 문구.md · image.png 를 게시물 하나로 읽음
- 문구.md 없는 하위 폴더 · 이름 규칙 밖 폴더는 무시
- 순서: 최근 날부터 · 같은 날은 날짜 폴더 게시물 먼저, 다음 하위 폴더 이름순
- 카드 key: 날짜 + 하위 폴더 이름
- 그림: R2 {날짜}-{하위 폴더}.jpg → 저장소 raw {날짜}/{하위 폴더}/image.png
- 묶음 위치: docs/marketing/2026-11-23/yen-reel/ (표지) · yen-carousel/ (첫 장)
- 작업 종류 ③: 단위 테스트 새로 · 머지 뒤 바로 main fast-forward

## 파일 계획
- apps/admin/src/features/marketing/drafts/{drafts.ts,read-drafts.server.ts,draft-card.tsx} · apps/admin/src/features/marketing/marketing-page.tsx(key) (builder)
- apps/admin/src/features/marketing/drafts/drafts.test.ts (test)
- docs/marketing/2026-11-23/{yen-reel,yen-carousel}/** (geo 준비 · lead 가 옮김)
- .agents/specs/0327-marketing-multi-post/**
- .agents/orchestration/TASKS.md

## 위험
- 기존 게시물의 순서 · key 가 바뀔 가능성: 날짜 폴더 게시물 규칙은 그대로 두고 단위 테스트로 확인

## 검증 계획
- drafts.test.ts: 읽기 규칙 · 순서 · key 중복 없음 · 그림 경로
- CI gate

## 계획과 달라진 점
- 기록 없음
