# SDD — 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 기존 리포트(`responsive.yml` · `security-audit.yml`)와 같은 틀: 라벨로 이슈 찾기 → 없으면 만들기 → 댓글
- 워크플로: checkout(fetch-depth 2 이상) → npm ci → `npx jscpd --reporters json --output .tmp/jscpd ...` → `node .agents/scripts/dup-report.mjs --json .tmp/jscpd/jscpd-report.json --changed <before..after 바뀐 파일> [--full]` → 글이 있으면 `gh issue comment`
- 바뀐 파일: `github.event.before..github.sha` diff · 첫 푸시 · 0000 before · 수동 실행은 full
- 첫 요약 여부: 이슈에 댓글이 0개면 full
- jscpd 설정은 `.jscpd.json`(루트) 한 곳

## 대안 · 트레이드오프
- PR 마다 댓글: 사용자 요청은 이슈 하나에 쌓기 → push develop
- 막는 검사: 원칙이 기록만 → continue-on-error

## 파일 계획
- package.json
- package-lock.json
- .jscpd.json
- .agents/scripts/dup-report.mjs
- .agents/scripts/dup-report.test.mjs
- .github/workflows/dup-report.yml
- .agents/orchestration/team.md
- .gitignore
- .agents/specs/0453-dup-report/**
- .agents/orchestration/TASKS.md

## 계획 밖 변경 이유

## 위험
- 첫 실행에서 중복이 너무 많음 → 상위 N · 기준 조정 기록
- 토큰 노출 → GH_TOKEN 은 env 로만 · echo 금지

## 검증 계획
- test: 단위(바뀐 파일만 · 새 중복 없으면 글 없음 · 글 모양 · 줄 링크) · 로컬 jscpd 실제 실행 개수 · 브랜치 workflow_dispatch 로 #572 첫 요약(가능하면) · gate

## 계획과 달라진 점
