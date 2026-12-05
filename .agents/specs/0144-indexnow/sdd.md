# SDD: 어떻게
> 요구사항: [prd.md](prd.md)

## 접근
- sitemap 의 lastModified 로 오늘 바뀐 주소를 고르는 순수 함수(scripts/indexnow-lib.ts) · 제출 스크립트
- GitHub Actions 예약이 스크립트 실행 · 키 파일은 작업 0133 에서 올린 것 사용

## 파일 계획
- apps/web/scripts/**
- apps/web/tsconfig.json
- .github/workflows/indexnow.yml
- docs/geo-measurement.md
- README.md
- .agents/specs/0144-indexnow/**

## 위험
- 워크플로는 보호 파일 · 사람 승인 필요
- 반복 제출 시 429

## 검증 계획
- 스크립트 로컬 실행(바뀐 주소 없음 · `--all`)
- 머지 뒤 첫 평일 자동 실행 확인

## 계획과 달라진 점
- 순수 함수를 앱 공용 폴더(src/shared)에 두었다가 역할 분담 테스트 실패로 scripts 옆으로 이동
