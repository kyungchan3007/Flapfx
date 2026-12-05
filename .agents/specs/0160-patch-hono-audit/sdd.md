# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- `npm audit fix` 실행으로 잠금 파일만 갱신

## 파일 계획
- package-lock.json
- .agents/specs/0160-patch-hono-audit/*

## 위험
- package-lock.json 은 보호 파일 · 사람 승인 필요

## 검증 계획
- npm audit · bash .agents/checks.sh

## 계획과 달라진 점
- 기록 없음
