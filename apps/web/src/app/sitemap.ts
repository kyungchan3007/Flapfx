import type { MetadataRoute } from "next";
import { api } from "@hav/shared/api";
import { PUBLIC_PAGES, SITE_URL } from "@/shared/site";
import { sitemapEntries } from "@/shared/seo/sitemap-entries";
import { CHIPS, budgetPath } from "@/features/budget/budget-rank";
import { loadTargets } from "@/features/prices/country/load";
import { travelCurrencies } from "@/shared/prices/currency-path";
import { DEFAULT_CODE } from "@/features/currencies/browse/route";

// 빌드 때 한 번 만듦 (정적 내보내기) · 통화 상세는 API 가 준 통화 전부 — 통화 페이지(generateStaticParams)와 같은 목록
export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [latest, airfare, countries] = await Promise.all([api.latest(), api.airfareCalendar(), loadTargets()]);
  // 환율을 안 보여 주는 /flights · 예산 페이지의 갱신일 — 항공권 달력을 받은 날 (받지 못하면 넣지 않음) · /about 은 글이 매일 바뀌지 않아 날짜를 넣지 않음
  const fetchedOn = airfare.ok ? airfare.data.fetchedOn : null;
  // 금액별 예산 페이지(/budget/<금액> · 작업 0560)의 날짜
  const budgets = CHIPS.map((c) => budgetPath(c.slug));
  const pageDates = Object.fromEntries(["/flights", ...budgets].map((p) => [p, fetchedOn]));
  // 대표 주소가 따로 있는 두 곳은 뺌 — /currencies 는 /currencies/USD · /budget 은 /budget/100 (작업 0619)
  const pages = PUBLIC_PAGES.filter((p) => p !== "/currencies" && p !== "/budget");
  const rates = latest.ok ? latest.data.rates : [];
  const entries = sitemapEntries(SITE_URL, [...pages, ...budgets], rates, pageDates, countries, travelCurrencies());
  if (rates.length > 0) return entries;
  // 환율이 없으면 통화 페이지는 달러 하나만 만들어짐(currencies/[code] 의 generateStaticParams) — 대표 주소라 날짜 없이 넣음
  return [...entries, { url: `${SITE_URL}/currencies/${DEFAULT_CODE}`, changeFrequency: "daily", priority: 0.5 }];
}
