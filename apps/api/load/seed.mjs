// 로컬 부하 테스트용 자료 SQL (작업 0624) — 운영 값이 아니라 줄 수와 모양만 맞춘 만든 값 · node seed.mjs > seed.sql
const DAY = 86400_000;
const now = Date.now();
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const at = new Date(now).toISOString();
const q = (v) => (v === null ? "null" : typeof v === "number" ? String(v) : `'${v}'`);

function insert(table, columns, rows) {
  for (let i = 0; i < rows.length; i += 200) {
    const values = rows.slice(i, i + 200).map((r) => `(${r.map(q).join(",")})`).join(",");
    console.log(`insert into ${table} (${columns}) values ${values};`);
  }
}

const CURRENCIES = "USD JPY EUR CNH GBP AUD CAD CHF HKD SGD THB IDR MYR NZD SAR AED BHD BND DKK KWD NOK SEK VND PHP TWD".split(" ");
const fx = [];
for (let d = 420; d >= 0; d--) {
  const t = now - d * DAY;
  if ([0, 6].includes(new Date(t).getUTCDay())) continue;
  CURRENCIES.forEach((c, i) => {
    const base = Number((100 + i * 50 + Math.sin(d / 20 + i) * 5).toFixed(2));
    fx.push([iso(t), c, ["JPY", "IDR", "VND"].includes(c) ? 100 : 1, base, base * 0.99, base * 1.01, ["VND", "PHP", "TWD"].includes(c) ? "ecos" : "koreaexim", at]);
  });
}
insert("fx_rates", "date,currency,unit,base_rate,ttb,tts,source,fetched_at", fx);

// 나라 190곳 × 5년 — 실제 나라 코드 몇 개와 채움 코드
const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const countries = ["KOR", "USA", "JPN", "VNM", "THA", ...Array.from({ length: 185 }, (_, i) => `X${letters[Math.floor(i / 26)]}${letters[i % 26]}`)];
const year = new Date(now).getUTCFullYear() - 1;
insert("price_levels", "country,year,level,source,fetched_at", countries.flatMap((c, i) => [0, 1, 2, 3, 4].map((y) => [c, year - y, 0.3 + (i % 10) / 10, "load", at])));
insert("imf_price_levels", "country,year,level,source,fetched_at", ["KOR", "TWN"].flatMap((c) => [0, 1, 2, 3, 4].map((y) => [c, year - y, 0.6, "load", at])));

// 항공권 18곳 × 받은 묶음 12개 × 출발일 55일
const AIRPORTS = "NRT KIX FUK HKG BKK TPE PVG DAD SIN CXR HAN SGN JFK CEB DPS CNX HKT LHR".split(" ");
insert(
  "airfare_calendar",
  "airport,fetched_on,depart,return_date,price,fetched_at",
  AIRPORTS.flatMap((a, i) =>
    Array.from({ length: 12 }, (_, b) => now - b * 3 * DAY).flatMap((f) =>
      Array.from({ length: 55 }, (_, d) => [a, iso(f), iso(f + (d + 1) * DAY), iso(f + (d + 8) * DAY), 200000 + i * 10000 + d * 100, at]),
    ),
  ),
);

insert("indicator_points", "series,period,value,source,fetched_at", Array.from({ length: 104 }, (_, w) => ["kcs-import:USD", iso(now - w * 7 * DAY), 1400 + w, "kcs", at]));
