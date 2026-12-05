// 옛 여행 물가 통화 걸러 보기 주소 → 통화별 정적 페이지 301 (작업 0481 · #627)
//   /prices?currency=EUR → /prices/currency/EUR · 쓰는 나라가 없는 통화 · 이상한 값 → /prices
//   currency 외의 쿼리(country 등)는 그대로 붙임 · 모든 host(운영 · 미리보기)에 같음 · /prices 는 run_worker_first 라 여기를 지남
import { legacyCurrencyTarget } from "../src/shared/prices/currency-path";

export type PricesRoute = { kind: "redirect"; location: string; status: 301 } | { kind: "pass" };

export function pricesRoute(url: URL): PricesRoute {
  if (url.pathname !== "/prices" && url.pathname !== "/prices/") return { kind: "pass" };
  const raw = url.searchParams.get("currency");
  if (raw === null) return { kind: "pass" };
  const rest = new URLSearchParams(url.searchParams);
  rest.delete("currency");
  const query = rest.toString();
  return { kind: "redirect", location: `${url.origin}${legacyCurrencyTarget(raw)}${query ? `?${query}` : ""}`, status: 301 };
}
