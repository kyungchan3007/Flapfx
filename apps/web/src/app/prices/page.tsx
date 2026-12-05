import type { Metadata } from "next";
import { loadPrices } from "@/features/prices/common/load-prices";
import { PricePage } from "@/features/prices/price-page";
import { JsonLd } from "@/shared/seo/json-ld";
import { breadcrumbLd, pageMeta } from "@/shared/seo/seo";

export const metadata: Metadata = pageMeta({ path: "/prices", title: "여행지 물가 비교 · 한국보다 싼 나라 · 비싼 나라 · Flapfx", description: "한국보다 물가가 싼 여행지 · 비싼 여행지 — 세계은행 물가 자료 · 오늘 그 나라 통화 신호" });

export default async function Page() {
  const { levels, signals, side } = await loadPrices("여행 물가");
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "여행 물가", path: "/prices" }])} />
      <PricePage levels={levels} signals={signals} side={side} />
    </>
  );
}
