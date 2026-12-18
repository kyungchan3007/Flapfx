import type { Metadata } from "next";
import { BudgetPage } from "@/features/budget/budget-page";
import { DEFAULT_CHIP, budgetPath } from "@/features/budget/budget-rank";
import { loadBudget } from "@/features/budget/load";
import { budgetPageFaq } from "@/features/budget/budget-faq";
import { JsonLd } from "@/shared/seo/json-ld";
import { breadcrumbLd, faqLd, pageMeta } from "@/shared/seo/seo";

export const metadata: Metadata = pageMeta({ path: "/budget", canonical: budgetPath(DEFAULT_CHIP.slug), title: "예산으로 여행지 찾기 · 항공권 + 7일 체류비 · Flapfx", description: "예산을 넣으면 인천 출발 왕복 항공권 최저가와 7일 체류비 어림값을 더해 싼 여행지부터 보여 줍니다" });

// 빌드 때 받은 값만 — 못 받으면 "자료를 받지 못했습니다" (작업 0537)
export default async function Page() {
  const data = await loadBudget();
  const faq = faqLd(budgetPageFaq(data));
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "예산으로 여행지 찾기", path: "/budget" }])} />
      {faq && <JsonLd data={faq} />}
      <BudgetPage {...data} />
    </>
  );
}
