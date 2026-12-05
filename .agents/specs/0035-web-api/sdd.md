# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- `apps/web/src/shared/api.ts`: 결과 `{ ok: true, data } | { ok: false, reason }`
- API 주소 기본값 `https://tripfx-api.developfff.workers.dev` · `TRIPFX_API_URL` 로 변경 가능
- docs/architecture.md 갱신

## 파일 계획
- apps/web/src/shared/**
- apps/web/package.json
- package-lock.json
- docs/architecture.md
- apps/api/src/features/prices/**

## 위험
- 원본 데이터 이상으로 화면 스키마 검사 실패

## 검증 계획
- api 단위 테스트 5개
- 실제 배포 API 로 한 번 받아 검사
- `bash .agents/checks.sh` · build

## 계획과 달라진 점
- 계획 밖: `apps/api/src/features/prices`: 세계은행 원본의 통화 단위 오류(짐바브웨 0.0003 등)로 검사 실패 → 0.05 ~ 5 밖 값은 수집 · 읽기에서 제외 (TRV-02) · API 재배포 필요
