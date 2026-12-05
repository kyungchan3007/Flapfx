import type { Metadata } from "next";
import { loadSideViews } from "@/features/prices/country/load";
import { currencyPricesMeta } from "@/features/prices/currency/currency-meta";
import { currencyPricesPath, travelCurrencies } from "@/shared/prices/currency-path";
import { PricePage } from "@/features/prices/price-page";
import { sideEntry } from "@/features/prices/side/side-view";
import { api } from "@hav/shared/api";
import { JsonLd } from "@/shared/seo/json-ld";
import { logFetchFailure } from "@/shared/errors/fetch-log";
import { breadcrumbLd, pageMeta } from "@/shared/seo/seo";

// 통화별 여행 물가 (작업 0481 · #627) — 그 통화를 쓰는 나라만 · 빌드 때 통화마다 HTML · 그 밖의 주소는 404
//   예전 /prices?currency= 는 브라우저에서 목록을 다시 그렸음 → 경로로 받아 정적 HTML 이 곧 최종 화면 · 옛 주소는 워커가 301
export const dynamicParams = false;

export function generateStaticParams() {
  return travelCurrencies().map((code) => ({ code }));
}

export async function generateMetadata({ params }: PageProps<"/prices/currency/[code]">): Promise<Metadata> {
  const { code } = await params;
  const { title, description } = currencyPricesMeta(code);
  return pageMeta({ path: currencyPricesPath(code), title, description });
}

export default async function Page({ params }: PageProps<"/prices/currency/[code]">) {
  const { code } = await params;
  const [levels, signals] = await Promise.all([api.priceLevels(), api.signals()]);
  logFetchFailure("통화별 여행 물가", "물가 수준", levels);
  logFetchFailure("통화별 여행 물가", "환율 신호", signals);
  const side = levels.ok ? (await loadSideViews(levels.data)).map(sideEntry) : [];
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "여행 물가", path: "/prices" }, { name: currencyPricesMeta(code).crumb, path: currencyPricesPath(code) }])} />
      <PricePage levels={levels} signals={signals} side={side} currency={code} />
    </>
  );
}
