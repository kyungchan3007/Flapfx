# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- lead 가 geo 에 큐 작업으로 조사를 넘기고 기다리지 않음
- geo 는 조사 · 보고 후 멈춤 · lead 는 기존 #157 기록과 대조해 댓글 작성

## 파일 계획
- .agents/specs/0161-sitemap-investigation/**
- .agents/orchestration/TASKS.md

## 위험
- geo 의 "Cloudflare 가 구글 IP 만 막음" 후보는 11-11 실제 URL 테스트(구글 쪽 정상 수신)와 어긋남 · 대조 필요
- 저장소 폴더를 팀이 함께 써서 lead 브랜치 변경이 다른 자리에 영향 · 동시 작업 시 worktree 분리 필요
- spec:new 가 main 기준 번호라 열린 PR(#174 · 0160)과 번호 겹침

## 검증 계획
- geo 보고의 다섯 항목 근거 확인 · #157 댓글 확인

## 계획과 달라진 점
- 작업 번호 0160 → 0161 (2026-11-14 git mv)
