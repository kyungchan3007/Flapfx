# PRD: 무엇을 · 왜

> 이슈 #751 이어서 · Quick · 패치(버그)

## 문제 · 목표
- 0543 배포 뒤 운영 수집에서도 대만 물가 수준 0건
- Cloudflare Workers 에서 IMF 직접 호출 (12-11 임시 Worker · D1 연결 없음)
  - User-Agent 빈 값 · flapfx-collector · flapfx-collector/1.0 · node: 403
  - flapfx-collector/1.0 (+https://flapfx.com) · curl · Wget: 200 (8회 연속 · TWN 있음)
- 로컬 확인(0543)과 Workers 결과가 다름 · 짧은 이름만으로는 막힘
- 수집기 이름 · 버전 · 연락 주소를 함께 붙여 운영 수집이 받게

## 요구
1. IMF 요청 User-Agent: flapfx-collector/1.0 (+https://flapfx.com)
2. 주석에 Workers 확인 결과를 사실대로

## 완료 기준
- [ ] bash .agents/checks.sh PASS (PR 최신 커밋 CI gate)
- [ ] 단위 테스트: User-Agent 가 위 값 그대로
