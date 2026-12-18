import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BudgetPage } from "@/features/budget/budget-page";
import { CHIPS, budgetPath } from "@/features/budget/budget-rank";
import { loadBudget } from "@/features/budget/load";
import { budgetPageFaq } from "@/features/budget/budget-faq";
import { JsonLd } from "@/shared/seo/json-ld";
import { breadcrumbLd, faqLd, pageMeta } from "@/shared/seo/seo";

// 예산 칩 금액마다 정적 페이지 — 그 밖의 금액 주소는 404 (작업 0560)
export const dynamicParams = false;

export function generateStaticParams() {
  return CHIPS.map(({ slug }) => ({ amount: slug }));
}

type Props = { params: Promise<{ amount: string }> };
const chipOf = (slug: string) => CHIPS.find((c) => c.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const chip = chipOf((await params).amount);
  if (!chip) return {};
  const won = `${chip.text}원`;
  return pageMeta({
    path: budgetPath(chip.slug),
    title: `${won}으로 갈 수 있는 해외여행지 · 항공권 + 7일 체류비 · Flapfx`,
    description: `${won}으로 갈 수 있는 해외여행지를 인천 출발 왕복 항공권 최저가와 7일 체류비 어림값을 더해 싼 곳부터 보여 줍니다`,
  });
}

export default async function Page({ params }: Props) {
  const chip = chipOf((await params).amount);
  if (!chip) notFound();
  const data = await loadBudget();
  const faq = faqLd(budgetPageFaq(data, chip.value));
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "예산으로 여행지 찾기", path: "/budget" }, { name: `${chip.text}원`, path: budgetPath(chip.slug) }])} />
      {faq && <JsonLd data={faq} />}
      <BudgetPage key={chip.slug} {...data} pageBudget={chip.value} />
    </>
  );
}
