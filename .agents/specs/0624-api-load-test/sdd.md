# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 운영 앱 코드(`src/index.ts` 의 `app`)를 그대로 부르는 로컬 전용 Worker `load/worker.ts`
  - 설정 `load/wrangler.jsonc` 에 운영 DB id · 예약 실행 · 브라우저 바인딩을 넣지 않음
  - 캐시 비우기 경로(`/__load/clear`)와 행 수 세기(`COUNT_ROWS=1`)는 여기에만 있음
- 행 수는 부하를 주지 않을 때 경로마다 한 번씩 잼 (세는 코드가 응답 시간에 섞이지 않게)
- 부하 도구는 k6 (별도 프로그램 · 의존성 파일을 바꾸지 않음)

## 파일 계획
- .agents/specs/0624-api-load-test/**
- apps/api/load/**
- apps/api/tsconfig.json (새 폴더를 타입 검사 · lint 대상에)

## 위험
- 운영에 부하가 가는 실수 → 스크립트가 127.0.0.1 이 아니면 시작하지 않음 · 설정에 운영 DB id 없음
- 부하를 주는 쪽과 받는 쪽이 같은 컴퓨터 → 값은 전후 비교에만 씀

## 검증 계획
- 작업 종류: 운영 코드 변경 없음 · 새 단위 테스트 없음
- 바꾼 파일 lint · 실제 실행 결과로 확인

## 허점
- 로컬 설정에 `--config` 를 빠뜨리면 wrangler 가 운영 설정을 읽음 · README 에 적음
