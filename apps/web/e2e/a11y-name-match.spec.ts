// 작업 0471 (#604 · WCAG 2.5.3) — 접근 이름은 화면에 보이는 글로 시작하고 자세한 뜻은 뒤에 " · " 로 · 6종
//   axe label-content-name-mismatch 0 (4페이지 × 375 · 1280) 와 시안의 이름 모양
import AxeBuilder from "@axe-core/playwright";
import { type Page, expect, test } from "@playwright/test";

const open = async (page: Page, path: string, width: number) => {
  await page.setViewportSize({ width, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
};
const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

for (const width of [375, 1280]) {
  for (const path of ["/", "/currencies", "/prices", "/flights"]) {
    test(`${path} ${width} — 보이는 글과 접근 이름이 어긋난 곳 0 (axe)`, async ({ page }) => {
      await open(page, path, width);
      const r = await new AxeBuilder({ page }).withRules(["label-content-name-mismatch"]).analyze();
      const bad = r.violations.flatMap((v) => v.nodes.map((n) => n.html.slice(0, 160)));
      expect(bad.slice(0, 5), `어긋난 곳 ${bad.length}`).toEqual([]);
    });
  }
}

test.describe("시안의 이름 (1280)", () => {
  test("① 홈 통화 줄 — 도시로 시작 · 나라는 맨 뒤 · '국기' 낭독 없음", async ({ page }) => {
    await open(page, "/", 1280);
    const links = tid(page, "dest-list").locator("a[href^='/currencies/']");
    expect(await links.count()).toBeGreaterThan(0);
    for (const link of await links.all()) {
      const city = (await link.locator("p").first().innerText()).trim();
      await expect(link).toHaveAccessibleName(new RegExp(`^${esc(city)} .+\\s*·\\s*[^·]+$`));
      await expect(link).not.toHaveAccessibleName(/국기/);
    }
  });

  test("② 통화 목록 줄 — 이름 · 코드 · 환율 · 내린 폭 · '90일 최고 대비'", async ({ page }) => {
    await open(page, "/currencies", 1280);
    const rows = tid(page, "currency-row");
    expect(await rows.count()).toBeGreaterThan(0);
    for (const row of (await rows.all()).slice(0, 6)) {
      const part = async (id: string) => (await row.locator(`[data-testid="${id}"]`).textContent())!.trim();
      await expect(row.locator("a")).toHaveAccessibleName(new RegExp(`^${[await part("currency-name"), await part("currency-code"), await part("currency-rate"), await part("currency-drop")].map(esc).join("\\s+")}\\s*·\\s*90일 최고 대비$`));
    }
  });

  test("③ 여행 물가 환율 칩 — 칩 글 뒤에 '○○ 통화 상세'", async ({ page }) => {
    await open(page, "/prices", 1280);
    const chips = page.locator('a[aria-label$="통화 상세"]');
    test.skip((await chips.count()) === 0, "환율 신호가 없는 빌드");
    for (const chip of await chips.all()) {
      const text = (await chip.innerText()).replace(/\s+/g, " ").trim();
      await expect(chip).toHaveAccessibleName(new RegExp(`^${esc(text)}\\s*·\\s*.+ 통화 상세$`));
    }
  });

  test("④ 도시 더 보기 — ▼ 는 낭독에서 숨김", async ({ page }) => {
    await open(page, "/flights", 1280);
    const more = tid(page, "airfare-more");
    test.skip((await more.count()) === 0, "더 보기가 없는 빌드");
    await expect(more).toContainText("▼");
    await expect(more.locator('[aria-hidden="true"]', { hasText: "▼" })).toHaveCount(1);
  });

  test("⑤ 가장 싼 날 칩 — 순위 · 날짜 · 만 원 뒤에 자세한 뜻", async ({ page }) => {
    await open(page, "/flights", 1280);
    const chips = tid(page, "airfare-top-chip");
    test.skip((await chips.count()) === 0, "항공권 자료가 없는 빌드");
    for (const chip of await chips.all()) {
      const [rank, short] = [(await chip.locator("small").textContent())!.trim(), (await chip.locator("b").textContent())!.trim()];
      await expect(chip).toHaveAccessibleName(new RegExp(`^${rank} \\d+/\\d+\\([일월화수목금토]\\) ${esc(short)}\\s*·\\s*${rank}위 \\d+월 \\d+일 출발 [\\d,]+원$`));
    }
  });

  test("⑥ 달력 날짜 — 요일 · 날짜 · 만 원 뒤에 '○월 ○일(요일) 출발 ○원'", async ({ page }) => {
    await open(page, "/flights", 1280);
    const cells = tid(page, "airfare-day");
    test.skip((await cells.count()) === 0, "항공권 자료가 없는 빌드");
    for (const cell of (await cells.all()).slice(0, 8)) {
      const part = async (id: string) => (await cell.locator(`[data-testid="${id}"]`).textContent())!.trim();
      const head = `${await part("airfare-day-wd")} ${await part("airfare-day-dt")} ${await part("airfare-day-pr")}`;
      await expect(cell).toHaveAccessibleName(new RegExp(`^${esc(head)}\\s*·\\s*\\d+월 \\d+일\\([일월화수목금토]\\) 출발 [\\d,]+원( · 가장 저렴한 날)?$`));
    }
  });
});

test.describe("좁은 화면(375) — 숨긴 글은 이름에서도 빠짐", () => {
  test("② 통화 목록 줄 — 코드 없이 이름 · 환율 · 내린 폭", async ({ page }) => {
    await open(page, "/currencies", 375);
    const row = tid(page, "currency-row").first();
    const part = async (id: string) => (await row.locator(`[data-testid="${id}"]`).textContent())!.trim();
    await expect(row.locator('[data-testid="currency-code"]')).toBeHidden();
    await expect(row.locator("a")).toHaveAccessibleName(new RegExp(`^${[await part("currency-name"), await part("currency-rate"), await part("currency-drop")].map(esc).join("\\s+")}\\s*·\\s*90일 최고 대비$`));
  });

  test("④ 도시 더 보기 — 보이는 '+N' 으로 시작 · 뒤에 '도시 N곳 더 보기'", async ({ page }) => {
    await open(page, "/flights", 375);
    const more = tid(page, "airfare-more");
    test.skip((await more.count()) === 0, "더 보기가 없는 빌드");
    const n = (await more.innerText()).match(/\+(\d+)/)?.[1];
    expect(n, "좁은 화면 글 '+N ▼'").toBeTruthy();
    await expect(more).toHaveAccessibleName(new RegExp(`^\\+${n}\\s*·\\s*도시 ${n}곳 더 보기$`));
  });
});

// 작업 0498: 창밖 달 막대 버튼 — aria-label 없이 내용이 이름 · 이름이 보이는 글("1월 127.3")로 시작(WCAG 2.5.3 보이는 글이 이름에 들어 있음)
for (const width of [375, 1280]) {
  test(`/flights ${width} — 달 막대 버튼의 이름이 보이는 글로 시작함 · aria-label 없음`, async ({ page }) => {
    await open(page, "/flights", width);
    const rows = await tid(page, "window-month").evaluateAll((els) => els.map((e) => ({ label: e.getAttribute("aria-label"), month: e.getAttribute("data-month"), visible: ((e as HTMLElement).innerText ?? "").replace(/\s+/g, " ").trim() })));
    test.skip(rows.length === 0, "항공 지수 자료 없는 빌드");
    for (const r of rows) {
      expect(r.label, `${r.month}월 aria-label 없음`).toBeNull();
      expect(r.visible.startsWith(`${r.month}월`), `${r.month}월 보이는 글 "${r.visible}"`).toBe(true);
    }
  });
}
