# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- AGENTS.md · protected.txt · 구조 문서 · domain 문서 작성
- README 작성 · 템플릿 원본용 파일 정리
- 보호 파일은 사용자 승인 뒤 `ALLOW_PROTECTED=1`

## 파일 계획
- AGENTS.md
- .agents/protected.txt
- docs/architecture.md
- docs/domain/**
- README.md
- package.json
- CHANGELOG.md
- CONTRIBUTING.md
- .github/ISSUE_TEMPLATE/**
- HANDOFF.md
- .gitignore

## 위험
- 밖 쓰기 훅이 메모리 폴더 쓰기를 막음 · 따옴표 안 `>` 오탐
- 보호 파일 승인이 저장되지 않아 커밋 뒤에도 Stop 훅이 실패 처리

## 검증 계획
- `ALLOW_PROTECTED=1 bash .agents/checks.sh`
- AGENTS.md 줄 수 · README 문구 확인

## 계획과 달라진 점
- 기록 없음
