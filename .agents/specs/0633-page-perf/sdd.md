# SDD: 어떻게

> 요구사항: [prd.md](prd.md)

## 접근
- 이번 단계는 Lighthouse 이전 값만. 고칠지는 결과를 보고 lead 가 정함
- 대상 `https://staging.flapfx.com` + 아래 경로
  - `/` · `/currencies` · `/currencies/USD` · `/flights` · `/prices` · `/prices/JPN` · `/prices/currency/JPY` · `/budget` · `/budget/100` · `/calc` · `/about` · `/updates` · `/design`
- 명령 (하나씩 차례로 · 동시에 돌리지 않음)
  - 모바일: `npx --yes lighthouse@12.8.2 <주소> --only-categories=performance --output=json --output-path=.tmp/perf-0633/before/<이름>-mobile-<1~3>.json --chrome-flags="--headless=new" --quiet`
  - 데스크톱: 위에 `--preset=desktop` · 파일 이름은 `-desktop-`
  - 저장소에 의존성을 더하지 않음 (`package-lock.json` 은 보호 파일)
- 순서: 1회차 전체 → 2회차 전체 → 3회차 전체 (한 페이지가 특정 시간대에 몰리지 않게) · 모두 78번
- 중앙값: 칸마다 3번 값의 가운데. 점수의 최소 · 최대도 함께 적음
- 읽는 값: `categories.performance.score` · audits 의 `largest-contentful-paint` · `cumulative-layout-shift` · `total-blocking-time` · `first-contentful-paint` · `speed-index` · `total-byte-weight` · `network-requests` 항목 수
- 페이지마다 LCP 요소와 CLS 가 0.1 을 넘으면 밀린 요소도 적음
- `runtimeError` 가 있거나 `finalDisplayedUrl` 이 대상과 다르면 실패로 보고 그 회차만 한 번 다시 잼. 또 실패하면 값은 "없음"

## 파일 계획
- .agents/specs/0633-page-perf/** (`results.md` 는 test 가 씀 · 이 작업에서만)
- 원본 JSON 은 `.tmp/perf-0633/` (git 밖)

## 계획 밖 변경 이유
- 없음

## 위험
- 측정 중 이 PC 에서 빌드 · e2e 를 돌리면 값이 흔들림 → 측정하는 동안 다른 자리에 일을 주지 않음
- 스테이징은 시험 자료라 `/flights` · `/prices` 는 실제보다 가볍게 나옴 → 결과 표에 표시
- Cloudflare 계정 한도를 운영과 나눠 씀 → 78번이면 Worker 요청 영향이 작음 · 배포 · 시험 자료 명령은 돌리지 않음

## 검증 계획
- 작업 종류: 측정만 · 코드 변경 없음 → 새 테스트 없음
- JSON 78개가 있는지, 표의 값이 JSON 에서 나온 중앙값인지 확인
- 커밋은 `test/staging-1222` 에만

## 허점
- 아직 없음
