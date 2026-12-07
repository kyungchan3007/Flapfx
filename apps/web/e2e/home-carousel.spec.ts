// 작업 0385 · 0436 — 첫 페이지 hero 캐러셀 e2e (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   0436: 장 세 장 card(12월 동남아 엽서) → board(동남아 안내판) → sea(여행 타이밍) · 각 7초 · 2026-12-31 23:59 KST 까지 · 뒤에는 sea 한 장
//   APG 캐러셀: region + group · 멈춤/재생 단추 · 숨은 장 inert · 점 단추 aria-current · 자동 넘김 중 aria-live=off
//   builder 표시: hero-carousel(data-auto) · hero-slide(data-slide · data-active) · hero-tabs · hero-tab(data-slide) · hero-prev · hero-next · hero-play · hero-live · hero-progress
//   두 동남아 장의 내용은 home-sea.spec.ts
import { type Page, expect, test } from "@playwright/test";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const IN = "2026-12-10T12:00:00+09:00";
const AFTER = "2027-01-02T00:00:00+09:00";
const BLUE = "rgb(36, 56, 168)";
const IDS = ["card", "board", "sea"] as const;
type Id = (typeof IDS)[number];

const slide = (page: Page, id: Id) => page.locator(`[data-testid="hero-slide"][data-slide="${id}"]`);
const tab = (page: Page, id: Id) => page.locator(`[data-testid="hero-tab"][data-slide="${id}"]`);
const slideOf = async (page: Page) => await page.locator('[data-testid="hero-slide"][data-active="true"]').getAttribute("data-slide");
const heroH = async (page: Page) => Math.round((await tid(page, "hero-carousel").boundingBox())?.height ?? Number.NaN);
const visibleH1 = (page: Page) => page.evaluate(() => [...document.querySelectorAll("h1")].filter((e) => e.checkVisibility({ checkVisibilityCSS: true })).length);

const open = async (page: Page, now = IN, reduced = false) => {
  if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install({ time: new Date(now) });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
};
const wideOnly = () => test.skip(({ viewport }) => (viewport?.width ?? 0) < 700, "시간을 기다리는 검사는 넓은 화면 프로젝트에서만");

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("flapfx:intro-off", "1"));
});

test.describe("장 구성 · APG 캐러셀 이름", () => {
  test("세 장 순서 card → board → sea · 처음은 card · region + group 이름 @wide", async ({ page }) => {
    await open(page);
    expect(await tid(page, "hero-slide").evaluateAll((els) => els.map((e) => e.getAttribute("data-slide")))).toEqual([...IDS]);
    expect(await slideOf(page)).toBe("card");
    await expect(page.locator("html")).toHaveAttribute("data-hero", "sea");
    const region = page.getByRole("region", { name: "오늘의 여행 소식" });
    await expect(region).toHaveCount(1);
    await expect(region).toHaveAttribute("aria-roledescription", "캐러셀");
    for (const [i, id] of IDS.entries()) {
      const s = slide(page, id);
      await expect(s).toHaveAttribute("role", "group");
      await expect(s).toHaveAttribute("aria-roledescription", "장");
      await expect(s).toHaveAttribute("aria-label", new RegExp(`^${i + 1} / 3 · \\S`));
    }
    await expect(slide(page, "card")).toHaveAttribute("aria-label", /12월엔 동남아로/);
  });

  test("점 단추 — 이름 'n번째 장: 제목' · 지금 장만 aria-current · tablist/tab 없음 · 이전/다음 이름", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await open(page);
    for (const [i, id] of IDS.entries()) await expect(tab(page, id)).toHaveAccessibleName(new RegExp(`^${i + 1}번째 장: \\S`));
    for (const id of IDS) {
      await tab(page, id).click();
      expect(await slideOf(page)).toBe(id);
      for (const other of IDS) {
        if (other === id) await expect(tab(page, other)).toHaveAttribute("aria-current", "true");
        else await expect(tab(page, other)).not.toHaveAttribute("aria-current", "true");
      }
    }
    await expect(page.getByTestId("hero-carousel").getByRole("tab")).toHaveCount(0);
    await expect(page.getByTestId("hero-carousel").getByRole("tablist")).toHaveCount(0);
    await expect(tid(page, "hero-prev")).toHaveAccessibleName("이전 장");
    await expect(tid(page, "hero-next")).toHaveAccessibleName("다음 장");
  });

  test("‹ › 는 처음 ↔ 마지막으로 돌아감", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await open(page);
    await tid(page, "hero-prev").click();
    expect(await slideOf(page)).toBe("sea");
    await tid(page, "hero-next").click();
    expect(await slideOf(page)).toBe("card");
    await tid(page, "hero-next").click();
    expect(await slideOf(page)).toBe("board");
  });

  test("옆으로 50px 이상 밀면 넘어감 (휴대폰 폭)", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    const box = await tid(page, "hero-carousel").boundingBox();
    const y = (box?.y ?? 0) + 40;
    const cdp = await page.context().newCDPSession(page);
    const drag = async (from: number, to: number) => {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: from, y }] });
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: to, y }] });
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    };
    await drag(60, 20);
    expect(await slideOf(page)).toBe("card");
    await drag(300, 200);
    expect(await slideOf(page)).toBe("board");
    await drag(100, 200);
    expect(await slideOf(page)).toBe("card");
  });
});

test.describe("숨은 장 — inert · Tab 이 닿지 않음", () => {
  test("어느 장이든 보이는 h1 하나 · 다른 두 장은 inert + aria-hidden @wide", async ({ page }) => {
    await open(page);
    for (const id of IDS) {
      await tab(page, id).click();
      await expect.poll(() => visibleH1(page), { timeout: 3_000 }).toBe(1);
      await expect(slide(page, id)).not.toHaveAttribute("inert", /.*/);
      for (const other of IDS.filter((x) => x !== id)) {
        await expect(slide(page, other)).toHaveAttribute("inert", "");
        await expect(slide(page, other)).toHaveAttribute("aria-hidden", "true");
      }
    }
  });

  for (const id of IDS) {
    test(`${id} 장 — Tab 80번에 숨은 장 안의 요소 초점 0`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await open(page);
      await tab(page, id).click();
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
      const bad: string[] = [];
      for (let i = 0; i < 80; i++) {
        await page.keyboard.press("Tab");
        const hidden = await page.evaluate(() => {
          const s = document.activeElement?.closest('[data-testid="hero-slide"]');
          return s && s.getAttribute("data-active") !== "true" ? `${s.getAttribute("data-slide")}: ${document.activeElement?.textContent?.trim().slice(0, 20)}` : null;
        });
        if (hidden) bad.push(hidden);
      }
      expect(bad).toEqual([]);
    });
  }
});

test.describe("멈춤 · 재생 단추", () => {
  wideOnly();

  test("보이는 단추 · 누르면 이름이 바뀌고 넘김이 멈춤 · 다시 누르면 이어서 넘어감", async ({ page }) => {
    test.setTimeout(60_000);
    await open(page);
    const play = tid(page, "hero-play");
    await expect(play).toBeVisible();
    await expect(play).toHaveAccessibleName("자동 넘김 멈춤");
    await expect(play).not.toHaveAttribute("aria-pressed", /.*/);
    await play.click();
    await expect(play).toHaveAccessibleName("자동 넘김 재생");
    await expect(tid(page, "hero-carousel")).toHaveAttribute("data-auto", "off");
    await play.blur();
    await page.mouse.move(2, 2);
    await page.waitForTimeout(9_000);
    expect(await slideOf(page)).toBe("card");
    await play.click();
    await expect(play).toHaveAccessibleName("자동 넘김 멈춤");
    await expect(tid(page, "hero-carousel")).toHaveAttribute("data-auto", "on");
    await play.blur();
    await page.mouse.move(2, 2);
    await expect(slide(page, "board")).toHaveAttribute("data-active", "true", { timeout: 10_000 });
  });

  test("키보드(Enter)로도 멈춤 @wide", async ({ page }) => {
    await open(page);
    await tid(page, "hero-play").focus();
    await page.keyboard.press("Enter");
    await expect(tid(page, "hero-play")).toHaveAccessibleName("자동 넘김 재생");
    await expect(tid(page, "hero-play")).toBeFocused();
  });
});

test.describe("자동 넘김 7초 · 알림 · 멈춤 조건", () => {
  wideOnly();

  test("7초마다 card → board → sea · 자동 중 aria-live=off · 단추로 넘기면 polite @wide", async ({ page }) => {
    test.setTimeout(60_000);
    await open(page);
    await expect(tid(page, "hero-live")).toHaveAttribute("aria-live", "off");
    await expect(slide(page, "board")).toHaveAttribute("data-active", "true", { timeout: 10_000 });
    await expect(tid(page, "hero-live")).toHaveAttribute("aria-live", "off");
    const t = Date.now();
    await expect(slide(page, "sea")).toHaveAttribute("data-active", "true", { timeout: 10_000 });
    expect(Date.now() - t).toBeGreaterThan(5_500);
    await tid(page, "hero-next").click();
    await expect(tid(page, "hero-live")).toHaveAttribute("aria-live", "polite");
  });

  test("움직임 줄이기 — 처음부터 꺼짐(단추 이름 '자동 넘김 재생' · 노란 줄 없음) · 9초 뒤에도 card @wide", async ({ page }) => {
    test.setTimeout(40_000);
    await open(page, IN, true);
    await expect(tid(page, "hero-carousel")).toHaveAttribute("data-auto", "off");
    await expect(tid(page, "hero-play")).toHaveAccessibleName("자동 넘김 재생");
    await expect(tid(page, "hero-progress")).toHaveCount(0);
    await page.waitForTimeout(9_000);
    expect(await slideOf(page)).toBe("card");
  });

  test("마우스를 올리면 멈춤 · 떼면 다시 감", async ({ page }) => {
    test.setTimeout(60_000);
    await open(page);
    const box = (await tid(page, "hero-carousel").boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + 40);
    await page.waitForTimeout(8_500);
    expect(await slideOf(page)).toBe("card");
    await page.mouse.move(2, 2);
    await expect(slide(page, "board")).toHaveAttribute("data-active", "true", { timeout: 10_000 });
  });

  test("동남아 입력칸에 쓰면 자동 넘김이 꺼지고 안 넘어감", async ({ page }) => {
    test.setTimeout(40_000);
    await open(page);
    await tid(page, "sea-search").click();
    await page.keyboard.type("방콕");
    await tid(page, "sea-search").blur();
    await page.mouse.move(2, 2);
    await expect(tid(page, "hero-carousel")).toHaveAttribute("data-auto", "off");
    await page.waitForTimeout(9_000);
    expect(await slideOf(page)).toBe("card");
  });
});

test.describe("높이 — 넘겨도 · 시간이 지나도 같음", () => {
  for (const [w, h] of [[1440, 900], [820, 1100], [390, 844]] as const) {
    test(`${w}px — 세 장을 넘겨도 hero 높이 같음`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await open(page);
      await page.evaluate(() => document.fonts.ready);
      const heights: number[] = [];
      for (const id of [...IDS, "card"] as const) {
        await tab(page, id).click();
        await page.waitForTimeout(700);
        heights.push(await heroH(page));
      }
      expect(Math.max(...heights) - Math.min(...heights), `높이 ${heights.join(" · ")}`).toBeLessThanOrEqual(1);
    });
  }
});

test.describe("기간 뒤 — 여행 타이밍 한 장", () => {
  test("2027-01-02: sea 한 장 · 단추 안 보임 · 동남아 장 안 보임 · 보이는 h1 하나", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await open(page, AFTER);
    await expect(page.locator("html")).toHaveAttribute("data-hero", "default");
    await expect(tid(page, "home-hero")).toBeVisible();
    await expect(tid(page, "sea-card")).toBeHidden();
    await expect(tid(page, "sea-board")).toBeHidden();
    for (const id of ["hero-tabs", "hero-prev", "hero-next", "hero-play"]) await expect(tid(page, id)).toBeHidden();
    expect(await visibleH1(page)).toBe(1);
  });

  test("끝 시각 1분 전(12-31 23:58)은 아직 세 장 @wide", async ({ page }) => {
    await open(page, "2026-12-31T23:58:00+09:00");
    await expect(page.locator("html")).toHaveAttribute("data-hero", "sea");
    await expect(tid(page, "sea-card")).toBeVisible();
  });
});

// ── 작업 0386 → 0436 — 세 장 모두 울트라마린 · 헤더도 같음 ──
test.describe("첫 그림 · 헤더 색", () => {
  const bg = (page: Page, sel: string) => page.locator(sel).first().evaluate((el) => getComputedStyle(el).backgroundColor);

  test("세 장 어디서나 헤더 · hero 바탕이 울트라마린", async ({ page }) => {
    await open(page);
    for (const id of IDS) {
      await tab(page, id).click();
      await expect.poll(() => bg(page, "header"), { timeout: 3_000 }).toBe(BLUE);
      await expect.poll(() => bg(page, '[data-testid="hero-carousel"]'), { timeout: 3_000 }).toBe(BLUE);
    }
  });

  test("자바스크립트가 붙기 전에도 data-hero 가 정해지고 card 장이 보임", async ({ page }) => {
    await page.route("**/_next/static/**/*.js", (route) => route.abort());
    await page.clock.install({ time: new Date(IN) });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).toHaveAttribute("data-hero", "sea");
    await expect(tid(page, "sea-card")).toBeVisible();
    await expect(tid(page, "home-hero")).toBeHidden();
  });
});
