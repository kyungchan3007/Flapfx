# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
기존 수집 예약을 유지하고 수집 결과 및 Pages 재빌드 후 화면의 환율 기준일을 확인한 뒤 화면 검사를 실행한다. 감시 상태를 저장해 중복 알림과 복구 알림을 처리한다. Pages 배포 완료 API 대신 빌드된 화면의 기준일을 최대 5분 재확인한다. 운영 Worker에 Browser Run 바인딩을 연결하고 배포 때 GitHub Secrets의 텔레그램 설정을 Worker Secret으로 주입한다.
장애가 확인되면 Browser Run으로 화면을 캡처해 텔레그램 사진 알림에 첨부한다. 캡처가 실패하면 문자 알림을 보낸다. 사진은 텔레그램 채팅에서 확인하며 별도 R2 보관은 후속 범위다.

## 대안 · 트레이드오프
LLM 상시 실행은 검사 기준이 명확한 이 작업에 비용과 운영 복잡도만 더한다. 단순 HTTP 검사는 빈 화면을 놓치므로 브라우저 검사도 필요하다.

## 파일 계획
- `.agents/specs/0403-site-monitor/**`: 원문·설계·추적
- `apps/api/src/features/monitor/**`: 검사·판정·알림
- `apps/api/src/env.ts`, `apps/api/src/index.ts`: 연동
- `apps/api/src/shared/env.ts`, `apps/api/src/scheduled/handler.ts`: 최신 develop의 구조 변경에 맞춰 바인딩 타입과 예약 연결을 옮김
- `apps/api/src/**/*.test.ts`: 관련 검증
- `apps/web/src/features/home/home.tsx`: 빌드 때 사용한 환율 기준일을 검사 가능한 속성으로 노출
- `docs/architecture.md`: 운영 구조
- `apps/api/wrangler.jsonc`, `.github/workflows/deploy-api.yml`: 필요 시 바인딩·배포 설정(보호 파일, 승인 전 수정 금지)
- `apps/api/worker-configuration.d.ts`: Browser Run 바인딩에 맞춰 Wrangler 생성 타입 갱신

## 계획 밖 변경 이유
- 최신 develop에서 예약 실행 코드가 `apps/api/src/index.ts`에서 `apps/api/src/scheduled/handler.ts`로 이동했고 환경 타입도 `apps/api/src/shared/env.ts`로 이동해, 감시 연결 위치를 함께 옮겼다.
- CI에서 설정과 생성 타입의 불일치를 확인해 `worker-configuration.d.ts`를 갱신했다.

## 위험
Pages 재빌드 중 오래된 화면을 데이터 미반영으로 오판할 수 있다. 배포 완료 확인 또는 유예 시간이 필요하다.

## 검증 계획
정상·접속 실패·빈 화면·데이터 지연·복구 단위 테스트, 타입 검사, PR CI gate를 확인한다.

## 계획과 달라진 점
- 예약 실행이 `scheduled/handler.ts` 로 옮겨진 develop 구조에 맞춰 감시 호출 위치를 옮김
- Browser Run 바인딩에 맞춰 Wrangler 생성 타입 갱신(CI 역할 경계 테스트가 불일치 발견)
- 검증 전용 수동 실행 경로는 운영 브랜치에 넣지 않음
