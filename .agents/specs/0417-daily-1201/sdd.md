# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 공개 응답 · 예약 실행 결과를 직접 조회해 docs/data-health.md 에 기록
- 질문 3판 순서대로 웹 검색 · 결과를 geo-answers JSON 과 search-evidence.md 로 남김
- 게시물 초안은 docs/marketing/2026-12-01/ 에 둠
- main 에 대기 작업이 없는지 확인 뒤 운영 반영

## 파일 계획
- .agents/specs/0417-daily-1201/**
- docs/data-health.md
- apps/api/data/geo-answers/2026-12-01.json
- docs/marketing/2026-12-01/**
- .tmp/**: 응답 · 검색 근거 · PR 본문 등 임시 자료, 커밋 제외

## 위험
- 검색 목록에서의 미발견을 모든 검색엔진의 미색인으로 오해할 위험
- 한글 파일 이름이 git diff 에서 인용되어 문서 변경도 전체 e2e 로 분류됨

## 검증 계획
- PR 최신 커밋 CI gate 확인

## 계획과 달라진 점
- 한글 파일 이름 문제로 새 문서 이름을 search-evidence.md · copy.md 로 정함 · 보호 검사기는 고치지 않음
