import type { Metadata } from "next";
import { CalcPage } from "@/features/import-calc/calc-page";
import { calcFaq } from "@/features/import-calc/calc-faq";
import type { CustomsRate } from "@/features/import-calc/common/customs-rate";
import { type Fetched, api } from "@hav/shared/api";
import type { FxLatest } from "@hav/shared/fx";
import { logFetchFailure } from "@/shared/errors/fetch-log";
import { monthPoints } from "@/shared/rate/month-points";
import { JsonLd } from "@/shared/seo/json-ld";
import { breadcrumbLd, faqLd, pageMeta } from "@/shared/seo/seo";

export const metadata: Metadata = pageMeta({ path: "/calc", title: "직구 계산기 · 면세 한도 · 관세 · 부가세 예상 · Flapfx", description: "해외 직구 물건 값을 원화로 · 면세 한도 안인지 · 넘으면 관세 · 부가세 예상" });

// 환율은 빌드 때 우리 API 에서 · 입력 · 계산은 브라우저 안에서만 (IMP-01)
export default async function Page() {
  const fetched = await api.latest();
  logFetchFailure("직구 계산", "오늘 환율", fetched);
  // 화면(클라이언트)으로 넘기는 값에는 기술 이유를 싣지 않음 — HTML 에 남지 않게 (작업 0407)
  const latest: Fetched<FxLatest> = fetched.ok ? fetched : { ok: false, reason: "" };
  // 관세청 과세환율 (작업 0163) — 통화마다 가장 최근 1주 + 달러 주별 흐름 · 못 받으면 빈 값 (수출입은행 환율 + 예상 금액 안내로 돌아감)
  const codes = latest.ok ? latest.data.rates.map((r) => r.currency) : [];
  // 수입물가지수 (한국은행 ECOS · 작업 0165) + 같은 기간 원/달러 — 못 받으면 "준비 중"
  const [trend, price, usd, ...lasts] = await Promise.all([api.indicator("kcs-import:USD", 26), api.indicator("ecos-import-price:krw", 36), api.historyBuckets("USD", 1000, "month"), ...codes.map((c) => api.indicator(`kcs-import:${c}`, 1))]);
  const customs: Record<string, CustomsRate> = {};
  codes.forEach((c, i) => {
    const f = lasts[i];
    const p = f.ok ? f.data.points.at(-1) : undefined;
    if (p) customs[c] = { perUnit: p.value, weekStart: p.period };
  });
  const faq = faqLd(calcFaq());
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "직구 계산기", path: "/calc" }])} />
      {faq && <JsonLd data={faq} />}
      <CalcPage latest={latest} customs={customs} trend={trend.ok ? trend.data.points : null} usdMonths={usd.ok ? monthPoints(usd.data.points) : null} importPrice={price.ok ? price.data.points : null} />
    </>
  );
}
