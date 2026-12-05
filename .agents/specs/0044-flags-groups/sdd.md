# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 통화 → 나라 · 이름 · 지역 표를 `currencies.ts` 한 곳으로 (copy.ts 이름 표 이동)
- 국기: country-flag-icons SVG 를 서버에서 그림
- 탭: 디자인 시스템 Tabs(Base UI)
- 작은 제목을 섹션 위가 아닌 글자 묶음 안으로 이동

## 파일 계획
- apps/web/src/features/home/**
- apps/web/package.json
- package-lock.json

## 위험
- 기록 없음

## 검증 계획
- 그룹 함수 테스트 5개
- 빌드 · 브라우저 확인 (탭 전환 · EU 국기 · 휴대폰)
- `bash .agents/checks.sh`

## 계획과 달라진 점
- 지역 안 순서가 API 알파벳 순이라 표 순서로 변경
