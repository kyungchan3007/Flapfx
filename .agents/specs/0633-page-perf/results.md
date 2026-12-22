# 결과 — 스테이징 페이지 성능 이전 값 (#919)

- 측정: 2026-12-22 15:18~15:35 (KST) · 대상 `https://staging.flapfx.com` · 시험 자료
- 도구: Lighthouse 12.8.2 (`--only-categories=performance` · `--headless=new` · 데스크톱은 `--preset=desktop`) · Chrome 159.0.8154.113 · Node 22.18.0
- PC: Apple M4 · 메모리 24GB · macOS 27.0.1
- 화면 × 페이지마다 3번의 중앙값 · 못 잰 값은 "없음"
- ※ `/flights` · `/prices` 는 시험 자료에 항공료 물가 지표 등이 없어 그래프 · 3D · 목록이 빠진 상태 → 운영보다 가볍게 나올 수 있음
- 브라우저별(Chrome · Edge · Firefox · Safari) 확인은 이번 단계에 없음

## 읽는 법

- `LCP s` 는 Lighthouse 가 느린 통신 · CPU 를 가정해 계산한 값 · 점수에 들어가는 값
- `관측 LCP s` 는 같은 실행에서 이 PC 가 제한 없이 실제로 그린 시각 (작업서의 읽는 값에 더한 참고 칸)
- 두 값의 차이가 큼 · 페이지마다 글꼴 파일이 약 200개 내려옴 (`/currencies` 예: 약 1.8MB) → 계산값이 커진 원인 후보 · 글꼴을 빼고 다시 재 확인한 것은 아님
- 같은 페이지의 점수가 회차마다 60대와 90대로 갈리는 곳이 있음 (최소~최대 칸)

## 모바일

| 페이지 | 점수 (최소~최대) | LCP s | 관측 LCP s | CLS | TBT ms | FCP s | Speed Index s | 전송량 KiB | 요청 수 | 글꼴 파일 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | 66 (56~69) | 28.75 | 1.00 | 0.000 | 2 | 3.51 | 4.49 | 2438 | 253 | 210 |
| `/currencies` | 68 (65~78) | 23.71 | 0.81 | 0.000 | 1 | 3.24 | 3.24 | 2266 | 245 | 204 |
| `/currencies/USD` | 66 (65~68) | 24.31 | 0.92 | 0.000 | 5 | 3.34 | 4.64 | 2272 | 247 | 204 |
| `/flights` ※ | 62 (61~63) | 24.79 | 0.76 | 0.000 | 7 | 3.09 | 7.61 | 2216 | 232 | 206 |
| `/prices` ※ | 68 (65~70) | 22.93 | 0.73 | 0.000 | 4 | 3.08 | 3.28 | 2163 | 228 | 203 |
| `/prices/JPN` | 69 (65~69) | 23.68 | 0.87 | 0.000 | 4 | 3.10 | 3.11 | 2254 | 240 | 209 |
| `/prices/currency/JPY` | 65 (65~82) | 17.55 | 0.80 | 0.000 | 0 | 3.12 | 4.11 | 2190 | 230 | 205 |
| `/budget` | 68 (64~83) | 25.71 | 0.98 | 0.000 | 2 | 3.21 | 3.39 | 2208 | 247 | 205 |
| `/budget/100` | 69 (68~69) | 25.64 | 0.86 | 0.000 | 5 | 3.16 | 3.16 | 2209 | 247 | 205 |
| `/calc` | 69 (68~69) | 24.32 | 0.85 | 0.000 | 3 | 3.20 | 3.21 | 2204 | 233 | 207 |
| `/about` | 67 (64~79) | 17.72 | 0.90 | 0.000 | 0 | 3.54 | 3.54 | 2346 | 250 | 205 |
| `/updates` | 66 (65~69) | 22.15 | 0.79 | 0.000 | 3 | 3.05 | 5.26 | 2109 | 227 | 205 |
| `/design` | 64 (62~81) | 20.73 | 0.95 | 0.000 | 4 | 3.43 | 4.32 | 2176 | 230 | 206 |

## 데스크톱

| 페이지 | 점수 (최소~최대) | LCP s | 관측 LCP s | CLS | TBT ms | FCP s | Speed Index s | 전송량 KiB | 요청 수 | 글꼴 파일 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | 59 (44~62) | 9.10 | 1.14 | 0.001 | 19 | 1.25 | 6.35 | 7772 | 333 | 211 |
| `/currencies` | 65 (64~95) | 8.80 | 0.77 | 0.001 | 0 | 1.57 | 1.95 | 2281 | 249 | 204 |
| `/currencies/USD` | 65 (61~98) | 11.13 | 0.86 | 0.001 | 0 | 1.67 | 2.19 | 2282 | 249 | 204 |
| `/flights` ※ | 93 (62~97) | 1.40 | 0.92 | 0.001 | 0 | 0.94 | 1.42 | 2215 | 235 | 209 |
| `/prices` ※ | 67 (63~97) | 12.95 | 0.84 | 0.001 | 0 | 1.47 | 1.72 | 2162 | 228 | 203 |
| `/prices/JPN` | 68 (64~69) | 8.29 | 0.65 | 0.001 | 0 | 1.54 | 1.54 | 2450 | 277 | 209 |
| `/prices/currency/JPY` | 67 (66~67) | 10.67 | 0.88 | 0.001 | 0 | 1.49 | 2.07 | 2190 | 230 | 205 |
| `/budget` | 69 (68~70) | 11.46 | 0.81 | 0.000 | 0 | 1.42 | 1.64 | 2208 | 247 | 205 |
| `/budget/100` | 70 (70~97) | 10.61 | 0.71 | 0.000 | 0 | 1.36 | 1.36 | 2208 | 247 | 205 |
| `/calc` | 71 (68~72) | 9.08 | 0.74 | 0.004 | 0 | 1.38 | 1.66 | 2288 | 247 | 207 |
| `/about` | 66 (64~68) | 12.99 | 0.88 | 0.001 | 0 | 1.61 | 1.75 | 2346 | 250 | 205 |
| `/updates` | 66 (65~67) | 12.82 | 0.69 | 0.000 | 0 | 1.83 | 1.83 | 2110 | 227 | 205 |
| `/design` | 63 (59~66) | 13.49 | 0.81 | 0.005 | 0 | 1.82 | 2.49 | 2177 | 230 | 206 |

## 기준을 넘은 페이지 (점수 90 아래 · LCP 2.5초 · CLS 0.1 초과)

- 모바일 `/`: 점수 66 · LCP 28.75s
- 모바일 `/currencies`: 점수 68 · LCP 23.71s
- 모바일 `/currencies/USD`: 점수 66 · LCP 24.31s
- 모바일 `/flights`: 점수 62 · LCP 24.79s
- 모바일 `/prices`: 점수 68 · LCP 22.93s
- 모바일 `/prices/JPN`: 점수 69 · LCP 23.68s
- 모바일 `/prices/currency/JPY`: 점수 65 · LCP 17.55s
- 모바일 `/budget`: 점수 68 · LCP 25.71s
- 모바일 `/budget/100`: 점수 69 · LCP 25.64s
- 모바일 `/calc`: 점수 69 · LCP 24.32s
- 모바일 `/about`: 점수 67 · LCP 17.72s
- 모바일 `/updates`: 점수 66 · LCP 22.15s
- 모바일 `/design`: 점수 64 · LCP 20.73s
- 데스크톱 `/`: 점수 59 · LCP 9.10s
- 데스크톱 `/currencies`: 점수 65 · LCP 8.80s
- 데스크톱 `/currencies/USD`: 점수 65 · LCP 11.13s
- 데스크톱 `/prices`: 점수 67 · LCP 12.95s
- 데스크톱 `/prices/JPN`: 점수 68 · LCP 8.29s
- 데스크톱 `/prices/currency/JPY`: 점수 67 · LCP 10.67s
- 데스크톱 `/budget`: 점수 69 · LCP 11.46s
- 데스크톱 `/budget/100`: 점수 70 · LCP 10.61s
- 데스크톱 `/calc`: 점수 71 · LCP 9.08s
- 데스크톱 `/about`: 점수 66 · LCP 12.99s
- 데스크톱 `/updates`: 점수 66 · LCP 12.82s
- 데스크톱 `/design`: 점수 63 · LCP 13.49s

## LCP 요소 · 밀린 요소 (CLS 0.1 초과만)

| 화면 · 페이지 | LCP 요소 | 밀린 요소 |
| --- | --- | --- |
| 모바일 `/` | `section.hp-hero > div.hp-inner > div.hp-copy > h2#sea-card-title “12월엔 동남아로.”` | - |
| 모바일 `/currencies` | `div.min-h-0 > div.rounded-[1.5rem] > section.rounded-[1.5rem] > h2#converter-title “실제로 바꿀 때”` | - |
| 모바일 `/currencies/USD` | `div.min-h-0 > div.rounded-[1.5rem] > section.rounded-[1.5rem] > h2#converter-title “실제로 바꿀 때”` | - |
| 모바일 `/flights` | `section.border-b > div.mx-auto > div.lg:flex > p.mt-6 “준비 중 — 통계청 국제항공료 지수를 아직 받지 못했습니다. 받으면 이 ”` | - |
| 모바일 `/prices` | `div.grid > div.col-start-2 > div.text-fg > h1.font-display “한국보다 물가가 낮은 나라가 없습니다”` | - |
| 모바일 `/prices/JPN` | `div.grid > div.col-start-2 > div.text-fg > h1.font-display “일본은 한국보다 67% 비쌉니다”` | - |
| 모바일 `/prices/currency/JPY` | `div.grid > div.col-start-2 > div.text-fg > h1.font-display “엔화 쓰는 일본은 한국보다 67% 비쌉니다”` | - |
| 모바일 `/budget` | `body.bg-surface > main.bud > div.bud-head > h1 “100만 원이면 어디로”` | - |
| 모바일 `/budget/100` | `body.bg-surface > main.bud > div.bud-head > h1 “100만 원이면 어디로”` | - |
| 모바일 `/calc` | `div.grid > section.col-start-2 > div.min-h-[calc(2.68*clamp(2.25rem,4.5vw,3.5rem)+0.75rem)] > h1#calc-title “$180 물건, 세금 없이 받습니다”` | - |
| 모바일 `/about` | `body.bg-surface > main#main > section.mx-auto > h1#about-title “환전 · 직구 시점을 숫자로 보는 곳”` | - |
| 모바일 `/updates` | `section.grid > ul.min-w-0 > li.grid > span.min-w-0 “휴대폰 홈 첫 화면이 손가락을 따라 자연스럽게 넘어갑니다”` | - |
| 모바일 `/design` | `body.bg-surface > section#numbers > div.mx-auto > h2.font-display “오늘, 달러는 싼 편입니다.”` | - |
| 데스크톱 `/` | `section.hp-hero > div.hp-inner > div.hp-copy > h2#sea-card-title “12월엔 동남아로.”` | - |
| 데스크톱 `/currencies` | `div.min-w-0 > h1.mt-4 > span.mt-1 > span.tabular-nums “100원”` | - |
| 데스크톱 `/currencies/USD` | `div.min-w-0 > h1.mt-4 > span.mt-1 > span.tabular-nums “100원”` | - |
| 데스크톱 `/flights` | `section.border-b > div.mx-auto > div.lg:flex > p.mt-6 “준비 중 — 통계청 국제항공료 지수를 아직 받지 못했습니다. 받으면 이 ”` | - |
| 데스크톱 `/prices` | `div.grid > div.col-start-2 > div.text-fg > h1.font-display “한국보다 물가가 낮은 나라가 없습니다”` | - |
| 데스크톱 `/prices/JPN` | `div.grid > div.col-start-2 > div.text-fg > h1.font-display “일본은 한국보다 67% 비쌉니다”` | - |
| 데스크톱 `/prices/currency/JPY` | `div.grid > div.col-start-2 > div.text-fg > h1.font-display “엔화 쓰는 일본은 한국보다 67% 비쌉니다”` | - |
| 데스크톱 `/budget` | `body.bg-surface > main.bud > div.bud-head > h1 “100만 원이면 어디로”` | - |
| 데스크톱 `/budget/100` | `body.bg-surface > main.bud > div.bud-head > h1 “100만 원이면 어디로”` | - |
| 데스크톱 `/calc` | `div.grid > section.col-start-2 > div.min-h-[calc(2.68*clamp(2.25rem,4.5vw,3.5rem)+0.75rem)] > h1#calc-title “$180 물건, 세금 없이 받습니다”` | - |
| 데스크톱 `/about` | `body.bg-surface > main#main > section.mx-auto > h1#about-title “환전 · 직구 시점을 숫자로 보는 곳”` | - |
| 데스크톱 `/updates` | `body.bg-surface > main#main > div.mx-auto > h1.font-display “업데이트 내역”` | - |
| 데스크톱 `/design` | `div.mx-auto > div.mt-10 > div > p.font-display “1,312원”` | - |

## 실행

- 첫 회차 시작 2026-12-22T06:18:39.702Z · 마지막 회차 시작 2026-12-22T06:34:31.317Z
- 시도 78번 · 실패 0번
- load average(1분) 1.4~3.8
- Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36
- benchmarkIndex 4212

## 보정 · 원인 확인 (lead)

- 관측 LCP 0.65~1.14초는 중앙값 · 회차별로는 78번 중 2번이 1.2초를 넘음 (홈 데스크톱 1회차 8.6초 · 홈 모바일 1회차 1.3초)
- `/calc` 모바일에 통신을 실제로 느리게 걸고 3번 (`--throttling-method=devtools`): 점수 55 · LCP 11.6~11.7초
- `/calc` 모바일에서 글꼴 요청을 막고 3번: 점수 55 · FCP 18.3~18.7초로 오히려 나빠짐 → 막힌 요청이 계산에 섞였을 수 있어 근거로 쓰지 않음
- 유력한 원인: HTML 이 글꼴 187개를 미리 받게 함 (`apps/web/src/app/layout.tsx` 의 글꼴 설정) · 운영 `/calc` HTML 도 187개 · 미리 받기를 끄고 재기 전이라 확정 아님
- 이후 값: 고친 것 없음
