# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- geo 준비 파일(.tmp/ig-0122/bundle-1123-euro/)의 image.png · 문구.md 를 11-24 폴더로 옮김
- 자료만이라 변경 기록 없음 · 머지 뒤 바로 main fast-forward

## 파일 계획
- docs/marketing/2026-11-24/**
- .agents/specs/0316-marketing-1124/**
- .agents/orchestration/TASKS.md

## 위험
- 기록 없음

## 검증 계획
- CI 에서 `bash .agents/checks.sh` PASS

## 계획과 달라진 점
- lead 가 사용자 선택 전 어드민 수정 안으로 먼저 움직여 test 의 테스트 먼저 커밋이 버려짐 · 최종은 11-24 칸 안
