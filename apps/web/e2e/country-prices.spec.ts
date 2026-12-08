// 작업 0344 — 나라별 여행 물가 페이지 /prices/[code] e2e (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   요구: 서버 첫 그림(정적 HTML)에 최종 문장이 들어가야 함 — 검색 · AI 가 읽음 → 자바스크립트 없이 받은 HTML 로 먼저 검사(page.request)
//   값은 날마다 달라서 문장 모양 · 연결 · 있고 없음만 봄 (물가 자료는 빌드 때 받은 것)
//   builder 가 다는 표시(data-testid) — 모두 나라 페이지 안
//     country-crumb     제목 위 경로 "여행 물가 › 일본" · 안에 "여행 물가" 링크(/prices)
//     (작업 0397: country-oneline 한 줄 답 상자는 지움 — 화면 · HTML 어디에도 없음)
//     next-card         "다음으로 볼 것" 카드 정확히 3장 (환전 · 항공권 · 예산) · 카드마다 링크 하나: 환전 → /currencies/<통화> · 예산 → #budget
//     compare-link      "○○과 견줘 볼 나라" 링크 네 곳 → /prices/XXX (자기 나라 아님)
//     faq-item          <details> 문항 · 처음 두 개는 open 속성 · JSON-LD FAQPage 와 같은 문항
//     route-card-link   /prices 노선 카드의 나라 이름 링크 → /prices/XXX
//     price-band-link   /prices 목록 칩(나라 줄)의 링크 → /prices/XXX
//   메타: <title> 에 나라 이름 · 길이 있는 description · canonical https://…/prices/XXX · FAQPage + BreadcrumbList JSON-LD
import { type Page, expect, test } from "@playwright/test";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const html = async (page: Page, path: string) => {
  const r = await page.request.get(path);
  expect(r.status(), `${path} 가 정적 페이지로 있어야 함 (generateStaticParams)`).toBe(200);
  return r.text();
};
const ldTypes = (h: string) => [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]) as { "@type": string; mainEntity?: { name: string }[] });

test.describe("나라 페이지 정적 HTML — 서버 첫 그림 (작업 0344)", () => {
  test("/prices/JPN — 제목 문장 · 메타 · FAQPage 가 자바스크립트 없이 들어 있음 @wide", async ({ page }) => {
    const h = await html(page, "/prices/JPN");
    expect(h).toMatch(/<h1[^>]*>[\s\S]*?일본은 한국보다 \d+% (비쌉니다|저렴합니다)|<h1[^>]*>[\s\S]*?일본은 한국과 물가가 비슷합니다/);
    expect(h.includes("오늘 기준 한 줄 답"), "HTML(RSC 자료 포함)에 한 줄 답 글이 남음: CountryView.oneLine 을 클라이언트 부품에 넘기지 않기").toBe(false); // 작업 0397: 상자를 지움
    expect(h.includes('data-testid="country-oneline"')).toBe(false);
    expect(h).toMatch(/<title>[^<]*일본[^<]*<\/title>/);
    expect(h).toMatch(/<meta name="description" content="[^"]{20,}"/);
    expect(h).toMatch(/<link rel="canonical" href="https?:\/\/[^"]+\/prices\/JPN\/?"/);
    const ld = ldTypes(h);
    const faq = ld.find((d) => d["@type"] === "FAQPage");
    expect(faq, "FAQPage 구조화 자료").toBeTruthy();
    expect(faq!.mainEntity!.length).toBeGreaterThanOrEqual(2);
    expect(ld.some((d) => d["@type"] === "BreadcrumbList")).toBe(true);
    // 화면의 문항과 구조화 자료의 문항이 같음
    for (const q of faq!.mainEntity!) expect(h).toContain(q.name.replace(/&/g, "&amp;"));
  });
});

test.describe("나라 페이지 화면 (작업 0344 · 시안 1-new · 2-new · 6-new)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/prices/JPN");
  });

  test("견줘 볼 나라를 누르면 그 나라 페이지 @wide @critical", async ({ page }) => {
    const first = tid(page, "compare-link").first();
    const href = await first.getAttribute("href");
    await first.click();
    await expect(page).toHaveURL(new RegExp(`${href}/?$`));
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/한국(보다 \d+% (저렴합|비쌉)니다|과 물가가 비슷합니다)/);
  });
});
