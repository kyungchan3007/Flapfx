# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- dup-report.mjs: buildComment 가 늘 글을 냄 · 0건이면 "중복 코드: 없음" + 출처 · 이미 적은 중복 거르기(seen)는 이슈 기준이라 뺌
- dup-report.yml: 이슈 찾기 · 만들기 · 라벨 단계 삭제 · 커밋으로 PR 번호 찾기 → 있으면 gh pr comment · 없으면 $GITHUB_STEP_SUMMARY · 권한 pull-requests: write
- team.md builder 절: #572 대신 "머지한 PR 댓글"
- 테스트: 0건 글 · 워크플로 약속 · 팀 규칙 문구를 새 방식으로

## 파일 계획
- .agents/specs/0489-dup-pr-comment/**
- .agents/scripts/dup-report.mjs
- .agents/scripts/dup-report.test.mjs
- .github/workflows/dup-report.yml
- .agents/orchestration/team.md

## 계획 밖 변경 이유

## 위험
- 머지 커밋에서 PR 번호를 못 찾음: commits/{sha}/pulls 로 찾고, 없으면 실행 요약에 남겨 기록은 잃지 않음
- 보호 파일(.agents/scripts · .github/workflows): harness-approved 라벨

## 검증 계획
- node --test .agents/scripts/dup-report.test.mjs
- 머지 뒤 이 PR 에 "중복 없음" 또는 후보 댓글이 달리는지 확인

## 허점
- 기록 이슈가 닫히면 새로 만드는 동작이 빈 이슈를 만듦 (#647)
