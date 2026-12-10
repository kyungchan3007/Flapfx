import type { Metadata } from "next";
import { api } from "@hav/shared/api";
import { BudgetPage } from "@/features/budget/budget-page";
import { logFetchFailure } from "@/shared/errors/fetch-log";
import { JsonLd } from "@/shared/seo/json-ld";
import { breadcrumbLd, pageMeta } from "@/shared/seo/seo";

export const metadata: Metadata = pageMeta({ path: "/budget", title: "예산으로 여행지 찾기 · 항공권 + 7일 체류비 · Flapfx", description: "예산을 넣으면 인천 출발 왕복 항공권 최저가와 7일 체류비 어림값을 더해 싼 여행지부터 보여 줍니다" });

// 빌드 때 받은 값만 — 못 받으면 "자료를 받지 못했습니다" (작업 0537)
export default async function Page() {
  const [calendar, levels] = await Promise.all([api.airfareCalendar(), api.priceLevels()]);
  logFetchFailure("예산 순위", "항공권 달력", calendar);
  logFetchFailure("예산 순위", "물가", levels);
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "예산으로 여행지 찾기", path: "/budget" }])} />
      <BudgetPage calendar={calendar.ok ? calendar.data : null} levels={levels.ok ? levels.data : null} />
    </>
  );
}
