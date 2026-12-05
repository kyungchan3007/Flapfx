# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 막대 비례: 화면에 들어올 때 채워지는 움직임 때문에 화면 밖 그려진 폭이 0, 정한 폭(style width %)으로 비교
- 빈 상태 글: 마침표 없는 어드민 문구에 맞춰 글 앞부분으로 확인
- 줄 겹침: 세 칸 격자의 다른 카드끼리가 아니라 같은 카드 안 줄끼리 비교

## 파일 계획
- apps/web/e2e/geo-bot-pages.spec.ts · .agents/specs/0305-geo-bot-pages-spec/**

## 위험
- 기록 없음

## 검증 계획
- 로컬 geo-bot-pages.spec 실행(넓은 화면 · 휴대폰)
- CI gate PASS 확인

## 계획과 달라진 점
- 기록 없음
