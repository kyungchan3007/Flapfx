# 환율에 영향을 주는 지표

원/달러 환율 옆에 나란히 보여 줄 월 단위 지표 (작업 0535 · 지금은 수집 · 저장까지, 화면은 별도 작업).

## 용어
| 용어 | 뜻 |
| --- | --- |
| 경상수지 | 상품 · 서비스 · 소득 거래의 수지 · 음수면 적자 |
| 외국인 증권투자 | 국제수지 금융계정의 증권투자(부채) = 외국인의 국내 증권 순투자 · 음수면 순매도 (가정) |

## 지표 · 출처 (한국은행 ECOS · 2026-12-10 항목 목록으로 확인)
| 지표 | 저장 이름 (`indicator_points.series`) | 표 · 항목 | 단위 |
| --- | --- | --- | --- |
| 한국 기준금리 | `ecos-macro:kr-base-rate` | 722Y001 · 0101000 | 연% |
| 미국 정책금리 | `ecos-macro:us-policy-rate` | 902Y006 · US | 연% |
| 경상수지 | `ecos-macro:current-account` | 301Y013 · 000000 | 백만 달러 |
| 외국인 증권투자 | `ecos-macro:foreign-portfolio` | 301Y013 · BOPF22000000 | 백만 달러 |
| 한국 소비자물가지수 | `ecos-macro:kr-cpi` | 902Y008 · KR | 지수 |
| 미국 소비자물가지수 | `ecos-macro:us-cpi` | 902Y008 · US | 지수 |

- 수집 목록: `apps/api/src/features/indicators/sources/ecos-macro.ts` ECOS_MACRO_SERIES

## 불변식 (항상 참이어야 하는 것)
| ID | 규칙 | 검사 |
| --- | --- | --- |
| DRV-01 | 받은 원값만 저장한다 — 음수 · 0 도 그대로 · 물가상승률 같은 계산 값은 저장하지 않음 | `ecos-macro.test.ts` · `collect.test.ts` |
| DRV-02 | 받지 못한 달 · 빈 값 · 숫자가 아닌 값은 행을 만들지 않는다 | `ecos-macro.test.ts` |
| DRV-03 | 지표를 환율 변동의 원인으로 해석하는 문구를 만들지 않는다 — 사실로 나란히 보여 주기만 (SIG-01 과 같은 원칙) | |
| DRV-04 | 지표 하나가 실패해도 나머지는 저장하고, 실행 기록 `ecos-macro` 에 실패한 지표를 적는다 | `collect.test.ts` |

## 수집
- 평일 12:00 회차의 월간 채우기에서, 경상수지의 최신 달이 두 달 전보다 오래되면 6개를 모두 받음 · 최근 24개월을 다시 받아 덮어씀
- `ECOS_KEY` 가 없으면 건너뜀

## 담당 경로
| 경로 |
| --- |
| apps/api/src/features/indicators/sources/ecos-macro.ts |
