// 작업 0560 — 예산별 고정 페이지 /budget/<금액>: 빌드 때 만드는 금액 · 제목 · 설명 · canonical
import { describe, expect, it, vi } from "vitest";

vi.mock("@/features/budget/budget-page", () => ({ BudgetPage: () => null }));

import { dynamicParams, generateMetadata, generateStaticParams } from "../app/budget/[amount]/page";

const AMOUNTS = ["50", "100", "200", "300"];
const meta = (amount: string) => generateMetadata({ params: Promise.resolve({ amount }) });

describe("/budget/<금액>", () => {
  it("50 · 100 · 200 · 300 만 빌드 때 만듦 · 그 밖의 금액은 404", async () => {
    expect(await generateStaticParams()).toEqual(AMOUNTS.map((amount) => ({ amount })));
    expect(dynamicParams).toBe(false);
  });
  it("제목 · 설명에 금액 · canonical · og:url 은 자기 주소", async () => {
    for (const amount of AMOUNTS) {
      const m = await meta(amount);
      expect(m.title, amount).toContain(`${amount}만원`);
      expect(m.description, amount).toContain(`${amount}만원`);
      expect(m.alternates?.canonical).toBe(`/budget/${amount}`);
      expect(m.openGraph?.url).toBe(`/budget/${amount}`);
    }
  });
});
