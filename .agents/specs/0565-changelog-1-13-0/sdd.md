# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- release:version 을 다시 돌리면 1.13.1 이 되므로 손으로 1.13.0 기록에 합침

## 파일 계획
- .changeset/0563-bot-routes.md (삭제)
- apps/web/CHANGELOG.md
- .agents/specs/0565-changelog-1-13-0/**

## 계획 밖 변경 이유

## 위험
- 변경 기록 형식 검사(changelog-ko) 와 어긋날 수 있음 → CI gate 로 확인

## 검증 계획
- CI gate
