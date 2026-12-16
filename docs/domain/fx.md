# 환율 (오늘 환율 + 추이)

## 용어
| 용어 | 뜻 |
| --- | --- |
| 기준일 | 데이터가 가리키는 영업일 (수집한 날과 다를 수 있음) |
| 매매기준율 | 은행이 고시하는 기준 환율 — 수출입은행 `deal_bas_r` (공식 명세 확인) |
| 송금 환율 | `ttb` 송금 받을 때 · `tts` 송금 보낼 때 — 수출입은행만 있음 (ECOS · 예비 출처는 빈 값) |
| 단위 | 엔 · 루피아 · 동은 100 단위로 고시 (`JPY(100)`) → `unit` 칸. 1 단위 값 = `baseRate / unit` |
| 추이 | 기준일 이전 30일 · 1년 값의 흐름 |

## 불변식 (항상 참이어야 하는 것)
| ID | 규칙 | 검사 |
| --- | --- | --- |
| FX-01 | 모든 환율 값은 출처 API와 기준일을 함께 표시한다 | 저장: `fx_rates.source` · `date` · 화면: 출처별 고시 문구 + "실시간 시세 미반영" (`apps/web/src/shared/rate/notice.ts` · 작업 0592) |
| FX-02 | 받지 못한 날(주말 · 공휴일 · 오류)의 값은 만들지 않는다 — 비워 두고 "자료 없음"으로 표시 | `apps/api/src/features/fx/collect.test.ts` "데이터 없는 날" · "주말을 채우지 않음" · "다른 날짜" |
| FX-03 | 통화 목록은 공식 출처 응답에 있는 것 전부 — 수출입은행 22개 + 한국은행 ECOS 3개(VND · PHP · TWD) = 25개 · 코드에 고정하지 않는다 (원화 자신 · 송금 환율이 0 인 옛 통화는 뺌 · 웹의 "제공하는 통화" 목록만 `fx-schedule.ts` 한 곳) | `sources.test.ts` "원화 자신 · 거래 안 하는 옛 통화는 빼고 나머지 전부" |
| FX-04 | 100 단위로 고시되는 통화(예: 엔)는 단위를 화면에 표시한다 | `sources.test.ts` "100 단위 통화" (저장) · `currency.test.ts` "단위 맞춤" (예비 출처는 엔도 1 단위로 옴 → 화면 단위로 맞춰 그림 · 작업 0058) · `sources.test.ts` "엔 · 루피아는 수출입은행처럼 100 단위로 저장" (작업 0072부터 예비 출처도 같은 단위로 저장 · 예전 줄은 마이그레이션 `0003_fx_unit_backfill` 로 고침 · 작업 0074 · 화면 맞춤은 다른 출처 대비로 남김) |
| FX-05 | 공식 원화 환율(수출입은행 · 한국은행 ECOS)이 예비(해외 중앙은행 공개 환율 · Frankfurter)보다 우선 — 예비는 이미 있는 값을 덮지 않는다 | `store.ts` saveRates (공식은 덮어쓰기 · 예비는 onConflictDoNothing) · 예비 값만 있는 날은 공식 값을 다시 시도해 덮음 (`daily.test.ts` · 작업 0121) |
| FX-06 | 환율 계산기(원 ↔ 외화)는 브라우저 안에서만 계산 · 매매기준율과 기준일 · 출처를 같이 · 송금 환율(tts · ttb)이 없으면 그 값은 보여 주지 않음 (지어내지 않음) | `apps/web/src/features/currencies/convert.test.ts` (작업 0086) |
| FX-07 | 평일 12:00 KST 수집을 놓쳐도 13:30 · 15:00 KST 에 "오늘 값이 없으면" 다시 수집 — 출처(수출입은행 · ECOS)마다 따로 판정해 빠진 출처만 다시 받음 · 한쪽 실패가 다른 쪽 저장을 막지 않음 · 새 값을 저장하면 사이트를 바로 다시 빌드 | `apps/api/src/features/fx/daily.test.ts` (작업 0094) |
| FX-08 | 환율을 자세히 보여 주는 화면(통화 상세 등)은 기준일이 오늘(한국 날짜)이 아니면 왜인지 한 줄 — 고시 전 · 늦음 · 주말 (값은 바꾸지 않음) · 홈은 생략하고 출처는 홈 바닥 띠에 (작업 0174) | `apps/web/src/shared/rate/freshness.test.ts` (작업 0095) |
| FX-09 | 예비는 공식 출처가 최근 30일에 준 통화만 채운다 — 예비로 넘어간 날 통화 목록이 22개 → 160개로 늘지 않게 (공식 기록이 없으면 거르지 않음) · 수출입은행이 실패한 날은 22개만 · 세 통화(ECOS)는 그날 한국 17:30 이후 마지막 다시 받기에서 수출입은행 공식 값은 있는데 ECOS 값만 없을 때에만 예비로 채움 (수출입은행 값이 없는 날은 공휴일일 수 있어 채우지 않음) · 다음 날부터 예비 날 복구가 ECOS 값으로 덮음 | `collect.test.ts` "공식 출처가 주던 통화만" (작업 0098) |
| FX-10 | Worker 예약이 안 돌아도 오늘 환율을 메움 — `POST /fx/ensure-today` (평일 · 한국 11:30 뒤 · 출처별로 오늘 값이 없을 때만 · 20분에 한 번까지 · 결과는 출처별 상태 · 줄 수만, 출처 메시지 없음) · GitHub Actions 가 30분마다 부름 | `apps/api/src/features/fx/collect/ensure.test.ts` (작업 0106) · `apps/api/src/shared/http/write-limit.test.ts` (20분 제한 · 작업 0590) |
| FX-11 | 통화 둘러보기 표의 "90일 최고보다"는 받은 환율 기록으로만 계산한다 — (오늘 값 − 최근 90일 최고) ÷ 최근 90일 최고 · 오늘이 최고면 "최고" · 기록이 없거나 신호가 없는 통화는 "—" (지어내지 않음) · 단위가 달라도 1 외화당 원으로 비교 · 값은 `/signal` 응답의 `latest` · `max` (추가 D1 읽기 없음) | `apps/web/src/features/currencies/lib/rate-table.test.ts` · `apps/api/src/features/signal/signal.test.ts` "max — 90일 최고" (작업 0260) |
| FX-12 | 한국은행 ECOS 는 베트남 동(`VND` · 100동 단위) · 필리핀 페소(`PHP`) · 대만 달러(`TWD`)의 매매기준율만 준다 — 송금 받을 때 · 보낼 때(`ttb` · `tts`)는 `null` 로 저장하고 화면은 "—" · 받은 값 그대로(항목 코드 → 통화 · 단위 고정표 밖의 항목 · 숫자가 아닌 값은 버림) · 실행 기록 출처는 `ecos-fx`(지표 수집의 `ecos` 와 섞이지 않게) | `apps/api/src/features/fx/sources/ecos-fx.test.ts` (작업 0526) |
| FX-13 | 기록을 주 · 달로 묶을 때: 하루 값(`baseRate / unit`)의 단순 평균(받은 순서대로 합 ÷ 날 수 · 결과는 구간 이름순) · 중간 반올림 · 평균의 평균 없음 · 빈 구간은 만들지 않음 · 최고 · 최저는 하루 값 그대로 · 원본 마지막 날은 별도 칸(`last`) · 화면은 API 가 묶은 값을 다시 평균 내지 않음 | `packages/shared/src/domain/currency.test.ts` (작업 0591) |

- 검사 칸이 비어 있는 규칙 = 아직 문서로만 있는 규칙. 위반이 한 번 나오면 테스트로 옮긴다

## 출처 (2026-10-28 결정 · 공식 문서 확인)
| 출처 | 역할 | 공식 안내 |
| --- | --- | --- |
| 한국수출입은행 현재환율 API | 주 출처 | 영업일 11시 전후 갱신 · 하루 1,000회 · RESULT 1 성공 · 2 DATA코드 · 3 인증 · 4 한도 · 비영업일 null |
| 한국은행 ECOS 통계표 731Y001 "주요국통화의 대원화환율" | 두 번째 공식 출처 (베트남 동 · 필리핀 페소 · 대만 달러) | 일별(D) · 영업일만 · 작성 기관 서울외국환중개 · 항목 0000035(원/베트남동 100동) · 0000034(원/필리핀페소) · 0000031(원/대만달러) · 키는 지표 수집과 같은 `ECOS_KEY` · 데이터 없음 INFO-200 은 실패가 아닌 빈 값 |
| Frankfurter v2 (화면 이름 "해외 중앙은행 공개 환율") | 예비 (키 없음 · 인증 오류 · 한도 · 장애일 때) | 키 없음 · 하루 · 월 한도 없음 · 주말도 값이 있음 → **주말은 채우지 않음** |

## 한 번 채우기 (작업 0526 · 배포 뒤 한 번)
- 하는 일: ECOS 731Y001 로 세 통화 최근 1년치 저장 · 같은 실행에서 예비로 남은 두 날(2026-04-06 · 09-15)을 수출입은행 값으로 다시 받기 · 받은 값만 저장 · 못 받으면 그대로
- 다시 불러도 같은 결과 (공식 값은 덮어쓰기라 줄이 늘지 않음) · D1 쓰기는 약 750줄 + 44줄
- 실행: 관리자 토큰으로 한 번 — `curl -X POST <api 주소>/v1/fx/backfill -H "Authorization: Bearer $ADMIN_TOKEN"` (토큰 값은 문서 · 로그에 쓰지 않음) · 응답은 출처별 상태 · 줄 수 · 사이트 다시 빌드 결과
- 순서: 새 마이그레이션 `0016_fx_ecos_cleanup`(예비로 들어간 세 통화 이틀치 삭제)가 배포 때 먼저 적용된 뒤 실행

## 달러에 고정된 통화 (작업 0289 · 통화 상세 셋째 줄)
- 기준: 해당 중앙은행이 공식으로 밝힌 **단일 고정 환율**이 있는 통화만. 통화 상세에 "(통화 이름)은(는) 미국 달러에 고정된 통화라 달러와 같이 움직입니다" 를 더함 (`USD_PEGGED` · `pegText` — `packages/shared/src/domain/currency.ts`)

| 통화 | 고정 환율 | 근거(공식) |
| --- | --- | --- |
| SAR 사우디 리얄 | 1달러 = 3.75 리얄 | 사우디중앙은행(SAMA) 2020-05-04 성명 "pegging the Saudi riyal to the US dollar … official rate of 3.75 riyals to the dollar" · sama.gov.sa/en-US/MediaCenter/News/Pages/news-557.aspx |
| AED 아랍에미리트 디르함 | 1달러 ≈ 3.6725 디르함 (개입 환율 3.672 매수 · 3.673 매도) | 아랍에미리트중앙은행(CBUAE) Domestic Market Operations "UAE Dirham peg against the US dollar" · centralbank.ae/en/our-operations/monetary-policy-and-domestic-markets/domestic-market-operations/ |
| BHD 바레인 디나르 | 1달러 = 0.376 디나르 | 바레인중앙은행(CBB) Monetary Policy "Bahrain maintains an exchange rate peg at 0.376 Bahraini dinars to the US dollar" · cbb.gov.bh/monetary-policy/ |

- 넣지 않은 통화: 홍콩 달러(HKMA 연계환율제 — 7.75 ~ 7.85 범위 연동이라 단일 고정이 아님 · hkma.gov.hk/eng/key-functions/money/linked-exchange-rate-system/) · 그 밖의 통화(쿠웨이트 디나르 · 브루나이 달러 · 덴마크 크로네 · 위안 등)는 이번에 "달러 단일 고정"이라는 공식 근거를 확인하지 못해 넣지 않음
- 새 통화를 더할 때는 위 표에 중앙은행 공식 안내를 먼저 적는다 (지어내지 않음)

## 확인 필요
- 공휴일(평일): 수출입은행은 값이 없지만, 수출입은행이 실패한 날엔 예비가 채울 수 있음 — 한국 공휴일 목록이 생기면 막기
- API 키 발급 · Cloudflare 등록은 사용자가 직접

## 담당 경로
| 경로 |
| --- |
| apps/web/src/features/fx/** |
| apps/api/src/features/fx/** |
