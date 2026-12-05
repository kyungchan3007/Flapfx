# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- log 화면에서 큰 제목 블록 제거 · h1 은 sr-only 로 유지
- docs/design.md 만드는 중 페이지 설명 갱신

## 파일 계획
- apps/web/src/features/log/**
- docs/design.md

## 위험
- 기록 없음

## 검증 계획
- 로컬 /log 넓은 화면 · 휴대폰 폭 확인
- `bash .agents/checks.sh`

## 계획과 달라진 점
- 제목이 빠져 장면 ① 패널이 처음에 약간 작게(0.86) 보임 · 스크롤하면 커져 그대로 둠
