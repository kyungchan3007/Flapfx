// ECOS 거시 지표 응답 — 작업 0535 · 2026-12-10 공개 샘플 키로 받은 실제 모양과 값 (6개 표 · 항목 · 2026-08 ~ 10)

export const macroRow = (table: string, item: string, time: string, value: string | null) => ({
  STAT_CODE: table,
  STAT_NAME: "통계표",
  ITEM_CODE1: item,
  ITEM_NAME1: "항목",
  ITEM_CODE2: null,
  ITEM_NAME2: null,
  ITEM_CODE3: null,
  ITEM_NAME3: null,
  ITEM_CODE4: null,
  ITEM_NAME4: null,
  UNIT_NAME: "지수 ",
  WGT: null,
  TIME: time,
  DATA_VALUE: value,
});

export const macroOk = (rows: ReturnType<typeof macroRow>[]) => ({ StatisticSearch: { list_total_count: rows.length, row: rows } });

const months = (table: string, item: string, values: [string, string, string]) => macroOk(values.map((v, i) => macroRow(table, item, ["202608", "202609", "202610"][i], v)));

/** series 이름 → 실제 응답 */
export const MACRO_REAL = {
  "ecos-macro:kr-base-rate": months("722Y001", "0101000", ["3", "3", "3"]),
  "ecos-macro:us-policy-rate": months("902Y006", "US", ["3.625", "3.875", "3.875"]),
  "ecos-macro:current-account": months("301Y013", "000000", ["46113", "61457.5", "50359"]),
  "ecos-macro:foreign-portfolio": months("301Y013", "BOPF22000000", ["-4847.7", "-13809.4", "-17396.9"]),
  "ecos-macro:kr-cpi": months("902Y008", "KR", ["120.05", "120.43", "120.73"]),
  "ecos-macro:us-cpi": months("902Y008", "US", ["153.62", "154.52", "154.78"]),
};
