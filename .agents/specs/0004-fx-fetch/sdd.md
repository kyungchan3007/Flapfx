# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `apps/api/src/features/fx/`: 출처 두 개 · collect · store · routes
- 수출입은행 명세는 공식 페이지에서 확인 (RESULT 코드 · 비영업일 null · 하루 1,000회 · oapi 주소)
- 수출입은행은 덮어쓰기 · 예비는 기존 줄 유지
- 토큰 비교는 길이 무관 비교
- `.dev.vars` 커밋 제외 · 보호 목록 추가

## 파일 계획
- apps/api/**
- package.json
- package-lock.json
- .gitignore
- .agents/protected.txt
- docs/domain/fx.md

## 위험
- 평일 공휴일에 예비 값이 채워질 수 있음 (공휴일 목록 없음)

## 검증 계획
- 단위 테스트 25개 (응답 읽기 · 예비 전환 · 주말 · 날짜 · 둘 다 실패 · 입력 · 토큰)
- 로컬 실제 수집 · Cron 실행 · typecheck
- `bash .agents/checks.sh` · CI

## 계획과 달라진 점
- 실제 수집에서 Frankfurter 주말 값 저장 · 예비 전환 때 실행 기록 출처 오류를 발견해 수정 · 테스트로 고정
