// 통화로 여행 물가 거르기 — 순수 함수 (작업 0193)
// 통화 상세의 "이 통화 쓰는 나라 물가 보기" 가 /prices/currency/CODE 로 오면 그 통화를 쓰는 나라만 보임 (작업 0481 · 예전 ?currency=)
// 나라 판정은 공용 countriesOf · 물가 자료가 없는 나라는 noData 로 남김(지어내지 않음) · 코드는 통화별 페이지를 만드는 통화(여행 나라가 있는 것)만 옴
import { currencyName } from "@hav/shared/currency";
import { eulReul } from "@hav/shared/josa";
import { countriesOf } from "@hav/shared/travel";
import type { PriceBand } from "./bands";

export type CurrencyFilter =
  | { kind: "all" }
  | { kind: "filtered"; code: string; bands: PriceBand[]; /** 쓰는 나라지만 물가 자료가 없는 나라(ISO) */ noData: string[]; notice: string };

/** code = 통화별 페이지의 통화 · null 이면 전체 목록 */
export function currencyFilter(bands: PriceBand[], missing: string[], code: string | null): CurrencyFilter {
  if (code === null) return { kind: "all" };
  const isos = countriesOf(code);
  const name = currencyName(code);
  return {
    kind: "filtered",
    code,
    bands: bands.map((b) => ({ ...b, rows: b.rows.filter((r) => isos.includes(r.country)) })).filter((b) => b.rows.length > 0),
    noData: isos.filter((iso) => missing.includes(iso)),
    notice: `${name}${eulReul(name)} 쓰는 나라 ${isos.length}곳`,
  };
}
