// 작업 0495 — 모든 페이지 "맨 위로" 버튼 e2e (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   시안: .tmp/mockup-top-v1.png (메인 폴더) · 요구: .agents/specs/0495-back-to-top/prd.md
//   DOM 계약(builder)
//     [data-testid="back-to-top"]  button type="button" · 레이아웃에 한 번(페이지마다 정확히 1개) · position fixed · 접근 이름 "맨 위로"(aria-label) · 안에 위쪽 화살표(svg aria-hidden)
//       data-visible="true" | "false"  보임 여부(보임 판정 = back-to-top-view.ts backToTopVisible)
//       숨김(false): opacity 0 · pointer-events none · aria-hidden="true" · 초점 순서에서 빠짐(inert 이거나 tabindex -1) — display:none 이 아니라 투명(자리 변화 없음 · 서서히 나타남)
//       보임(true):  opacity 1 · aria-hidden 없음 · inert 아님 · tabindex 0 이상
//       크기 휴대폰(Pixel 7) 48px · 넓은 화면(Desktop) 52px · 오른쪽 여백 휴대폰 16px · 넓은 화면 32px (안전 영역 없는 기기 기준)
//       아래 위치: 바닥 고정 띠(rate-ticker data-variant="fixed")가 있는 페이지 = 띠 위쪽 끝 − 16px · 홈 = 화면 바닥 − 16px
//       초점 테두리: 키보드 초점이면 outline-style 이 none 이 아니고 outline-width 2px 이상
//     누르면: window.scrollTo({ top: 0, behavior }) 한 번 — behavior 는 움직임 줄이기면 "smooth" 가 아님("auto" | "instant") · 아니면 "smooth"
//       이동이 끝나면 document.activeElement 가 #main(없으면 첫 h1) · 초점 때문에 스크롤이 다시 내려가지 않음(preventScroll)
//     숨는 때: 바텀 시트 · 사이드 패널(aria-modal="true" 대화창) · 메뉴 버튼 aria-expanded="true" 가 있을 때 → data-visible="false"
//   위치 변화: 나타나고 사라져도 다른 요소 위치 · 문서 높이는 그대로
import AxeBuilder from "@axe-core/playwright";
import { type Locator, type Page, expect, test } from "@playwright/test";
import { hydrated } from "./helpers";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const btn = (page: Page) => tid(page, "back-to-top");
const fixedTicker = (page: Page) => page.locator('[data-testid="rate-ticker"][data-variant="fixed"]');
const PAGES = ["/", "/currencies/USD", "/prices/JPN", "/flights"]; // 반 화면 넘게 내려갈 수 있는 긴 페이지
const FRAMES = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 150))));

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    try {
      localStorage.setItem("flapfx:intro-off", "1");
    } catch {}
    // scrollTo 호출 기록 — 누름이 smooth 인지 확인용(테스트 자신의 이동은 scrollTop 으로 해서 기록에 안 섞임)
    const w = window as unknown as { __scrollCalls: unknown[] };
    w.__scrollCalls = [];
    const orig = window.scrollTo.bind(window);
    window.scrollTo = ((...a: unknown[]) => {
      w.__scrollCalls.push(a);
      return (orig as (...x: unknown[]) => void)(...a);
    }) as typeof window.scrollTo;
  });
});

const box = async (loc: Locator, name: string) => {
  const b = await loc.first().boundingBox();
  if (!b) throw new Error(`${name} 가 화면에 없음`);
  return b;
};
const setY = async (page: Page, y: number) => {
  await page.evaluate((v) => {
    (document.scrollingElement ?? document.documentElement).scrollTop = v;
  }, y);
  await page.evaluate(FRAMES);
};
const vh = (page: Page) => page.evaluate(() => innerHeight);
const maxY = (page: Page) => page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
const scrollYNow = (page: Page) => page.evaluate(() => Math.round(window.scrollY));
/** 반 화면보다 충분히 아래(1.5배 또는 문서 끝 중 작은 쪽)로 내려 버튼이 보이게 함 */
async function scrollDown(page: Page) {
  const h = await vh(page);
  const max = await maxY(page);
  expect(max, "반 화면 넘게 내려갈 수 있는 페이지").toBeGreaterThan(h * 0.5 + 10);
  await setY(page, Math.min(Math.floor(h * 1.5), max));
}
async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(btn(page)).toHaveCount(1);
  await hydrated(btn(page));
}
const visible = (page: Page) => expect(btn(page)).toHaveAttribute("data-visible", "true");
const hidden = (page: Page) => expect(btn(page)).toHaveAttribute("data-visible", "false");

test.describe("나타남 — 맨 위 숨김 · 반 화면 넘게 내리면 보임", () => {
  for (const path of PAGES) {
    test(`${path} — 맨 위에서는 안 보이고 초점 순서에서 빠짐 · 내리면 보임 · 위로 올라와도 반 화면 아래면 계속 보임 · 맨 위로 오면 숨음`, async ({ page }) => {
      await open(page, path);
      await hidden(page);
      const state = (loc: Locator) =>
        loc.evaluate((el) => {
          const b = el as HTMLButtonElement;
          const cs = getComputedStyle(b);
          return { opacity: cs.opacity, pe: cs.pointerEvents, aria: b.getAttribute("aria-hidden"), inert: b.inert, tab: b.tabIndex, pos: cs.position };
        });
      let s = await state(btn(page));
      expect(s.pos, "떠 있는 버튼").toBe("fixed");
      expect(s.opacity, "숨김 = 투명").toBe("0");
      expect(s.pe, "숨김 = 누를 수 없음").toBe("none");
      expect(s.aria, "숨김 = 보조기기에서 빠짐").toBe("true");
      expect(s.inert || s.tab === -1, "숨김 = 초점 순서에서 빠짐").toBe(true);
      await expect(page.getByRole("button", { name: "맨 위로" })).toHaveCount(0); // 접근성 트리에서 빠짐

      await scrollDown(page);
      await visible(page);
      await expect.poll(async () => (await state(btn(page))).opacity, { message: "서서히 나타나 완전히 보임" }).toBe("1");
      s = await state(btn(page));
      expect(s.pe).not.toBe("none");
      expect(s.aria).not.toBe("true");
      expect(s.inert).toBe(false);
      expect(s.tab).toBeGreaterThanOrEqual(0);
      await expect(page.getByRole("button", { name: "맨 위로" })).toHaveCount(1);
      await expect(page.getByRole("button", { name: "맨 위로" })).toBeVisible();

      // 위로 스크롤할 때만이 아니라 내려가 있는 동안 늘 보임(사용자 결정) — 조금 올려도 반 화면 아래면 그대로
      const h = await vh(page);
      await setY(page, Math.floor(h * 0.8));
      await visible(page);
      await setY(page, 0);
      await hidden(page);
    });
  }

  test("경계 — 화면 높이의 0.5배 바로 위는 숨음 · 이상은 보임", async ({ page }) => {
    await open(page, "/currencies/USD");
    const h = await vh(page);
    const th = h * 0.5;
    await setY(page, Math.floor(th) - 2);
    await hidden(page);
    await setY(page, Math.ceil(th) + 2);
    await visible(page);
  });
});

test.describe("누름 — 맨 위로 · 움직임 줄이기 · 초점", () => {
  test("누르면 부드럽게(smooth) 맨 위로 · 끝나면 초점이 본문 시작(#main) · 스크롤은 그대로 맨 위", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await open(page, "/currencies/USD");
    await scrollDown(page);
    await visible(page);
    await page.evaluate(() => ((window as unknown as { __scrollCalls: unknown[] }).__scrollCalls.length = 0));
    await btn(page).click();
    const calls = await page.evaluate(() => (window as unknown as { __scrollCalls: unknown[][] }).__scrollCalls);
    expect(calls.length, "window.scrollTo 한 번").toBe(1);
    const arg = calls[0]?.[0] as { top?: number; behavior?: string } | undefined;
    expect(arg?.top, "맨 위(0)로").toBe(0);
    expect(arg?.behavior, "움직임 줄이기가 아니면 부드럽게").toBe("smooth");
    await expect.poll(() => scrollYNow(page), { message: "맨 위에 도착", timeout: 8000 }).toBe(0);
    await expect
      .poll(() => page.evaluate(() => document.activeElement === (document.querySelector("#main") ?? document.querySelector("h1"))), { message: "초점이 #main(없으면 첫 h1)" })
      .toBe(true);
    await page.evaluate(FRAMES);
    expect(await scrollYNow(page), "초점 때문에 스크롤이 다시 내려가지 않음").toBe(0);
    await hidden(page); // 맨 위에 오면 다시 숨음
  });

  test("올라가는 도중 사용자가 스크롤로 끊으면(도착 없음) 반 화면 위에서 버튼이 남지 않음", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await open(page, "/currencies/USD");
    await scrollDown(page);
    await visible(page);
    await btn(page).click();
    // 올라가는 중에 직접 스크롤(휠 · 터치와 같이 진행 중인 부드러운 이동을 끊음) — 반 화면 위 150px 로 멈춤
    await setY(page, 150);
    // 끊은 자리에서 멈춤 — 진행 중이던 부드러운 이동이 한두 프레임 더 움직일 수 있어 값이 정확히 150 은 아님 (작업 0499)
    //   그래서 "프레임이 지난 뒤 값이 더 변하지 않음 · 0 이 아님(도착하지 않음) · 150 이하(끊은 자리를 넘어 내려가지 않음)" 로 확인
    await page.evaluate(FRAMES);
    const stopped = await scrollYNow(page);
    await page.evaluate(FRAMES);
    expect(await scrollYNow(page), "끊은 뒤 프레임이 지나도 그 자리에서 더 움직이지 않음").toBe(stopped);
    expect(stopped, "맨 위에 도착하지 않음").toBeGreaterThan(0);
    expect(stopped, "끊은 자리(150)를 넘지 않음").toBeLessThanOrEqual(150);
    await hidden(page);
    await page.evaluate(FRAMES);
    await hidden(page); // 시간이 지나도 다시 나타나지 않음
    // 끊은 뒤 다시 내려가면 정상으로 보임
    await scrollDown(page);
    await visible(page);
  });

  test("움직임 줄이기면 smooth 없이 바로 맨 위 · 초점은 같음", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "/currencies/USD");
    await scrollDown(page);
    await visible(page);
    await page.evaluate(() => ((window as unknown as { __scrollCalls: unknown[] }).__scrollCalls.length = 0));
    await btn(page).click();
    const calls = await page.evaluate(() => (window as unknown as { __scrollCalls: unknown[][] }).__scrollCalls);
    expect(calls.length).toBe(1);
    const arg = calls[0]?.[0] as { top?: number; behavior?: string } | number | undefined;
    if (typeof arg === "object") {
      expect(arg.top).toBe(0);
      expect(arg.behavior, "움직임 줄이기 = smooth 아님").not.toBe("smooth");
    }
    await page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
    expect(await scrollYNow(page), "두 프레임 안에 바로 맨 위").toBe(0);
    await expect.poll(() => page.evaluate(() => document.activeElement === (document.querySelector("#main") ?? document.querySelector("h1")))).toBe(true);
  });

  test("키보드: 초점을 주고 Enter 로도 맨 위 · 초점 테두리(outline 2px 이상)", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page, "/currencies/USD");
    await scrollDown(page);
    await visible(page);
    await btn(page).focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab"); // 키보드로 돌아와야 :focus-visible
    await expect(btn(page)).toBeFocused();
    const ring = await btn(page).evaluate((el) => {
      const cs = getComputedStyle(el);
      return { style: cs.outlineStyle, width: parseFloat(cs.outlineWidth) };
    });
    expect(ring.style, "초점 테두리").not.toBe("none");
    expect(ring.width, "초점 테두리 두께").toBeGreaterThanOrEqual(2);
    await page.keyboard.press("Enter");
    await expect.poll(() => scrollYNow(page)).toBe(0);
  });
});

test.describe("모양 · 위치 — 크기 · 여백 · 띠 위 16px · 홈 바닥 16px", () => {
  for (const path of PAGES) {
    test(`${path} — 크기 · 오른쪽 여백 · 아래 위치 · 띠와 겹침 0 · 화면 밖 0 · 누르는 영역 44 이상`, async ({ page, isMobile }) => {
      await open(page, path);
      await scrollDown(page);
      await visible(page);
      await expect.poll(async () => (await btn(page).evaluate((el) => getComputedStyle(el).opacity))).toBe("1");
      const b = await box(btn(page), "버튼");
      const size = isMobile ? 48 : 52;
      expect(Math.abs(b.width - size), `너비 ${size}`).toBeLessThanOrEqual(1);
      expect(Math.abs(b.height - size), `높이 ${size}`).toBeLessThanOrEqual(1);
      expect(Math.min(b.width, b.height), "누르는 영역 44 이상").toBeGreaterThanOrEqual(44);
      expect(Math.abs((await page.evaluate(() => innerWidth)) - (b.x + b.width) - (isMobile ? 16 : 32)), `오른쪽 여백 ${isMobile ? 16 : 32}`).toBeLessThanOrEqual(1);
      expect(b.x, "화면 밖(왼쪽) 0").toBeGreaterThanOrEqual(0);
      const ih = await vh(page);
      expect(b.y, "화면 밖(위) 0").toBeGreaterThanOrEqual(0);
      expect(b.y + b.height, "화면 밖(아래) 0").toBeLessThanOrEqual(ih);
      if (path === "/") {
        await expect(fixedTicker(page)).toHaveCount(0);
        expect(Math.abs(ih - (b.y + b.height) - 16), "홈은 바닥에서 16px").toBeLessThanOrEqual(1);
      } else {
        const t = await box(fixedTicker(page), "바닥 띠");
        expect(Math.abs(t.y - (b.y + b.height) - 16), "띠 위 16px").toBeLessThanOrEqual(1);
        expect(b.y + b.height, "띠와 겹침 0").toBeLessThanOrEqual(t.y);
      }
    });
  }
});

test.describe("바텀 시트 · 패널 · 메뉴가 열려 있으면 숨음", () => {
  test("통화 상세 — 다른 나라 통화 사이드바(휴대폰은 아래 시트)가 열리면 숨음 · 닫으면 다시 보임", async ({ page }) => {
    await open(page, "/currencies/USD");
    await scrollDown(page);
    await visible(page);
    const more = tid(page, "currency-more");
    await hydrated(more);
    const sidebar = tid(page, "currency-sidebar");
    await expect(async () => {
      if (!(await sidebar.isVisible())) await more.evaluate((el) => (el as HTMLElement).click());
      await expect(sidebar).toBeVisible({ timeout: 1000 });
    }).toPass({ timeout: 10_000 });
    await expect(sidebar).toHaveAttribute("aria-modal", "true");
    await hidden(page);
    await tid(page, "currency-sidebar-close").evaluate((el) => (el as HTMLElement).click());
    await expect(sidebar).toBeHidden();
    await visible(page);
  });

  test("휴대폰 — 통화 칩 더보기 바텀 시트가 열리면 숨음 · 닫으면 다시 보임 @critical", async ({ page, isMobile }) => {
    test.skip(!isMobile, "바텀 시트는 휴대폰만");
    await open(page, "/currencies/USD");
    await scrollDown(page);
    await visible(page);
    const more = tid(page, "chip-more");
    if ((await more.count()) === 0) test.skip(true, "이 자료에서는 칩이 모두 들어가 더보기가 없음");
    await more.evaluate((el) => (el as HTMLElement).click());
    await expect(tid(page, "chip-sheet")).toBeVisible();
    await hidden(page);
    await tid(page, "chip-sheet-close").evaluate((el) => (el as HTMLElement).click());
    await expect(tid(page, "chip-sheet")).toBeHidden();
    await visible(page);
  });

  test("휴대폰 — 메뉴(aria-expanded=true)가 열리면 숨음 · 닫으면 다시 보임 @critical", async ({ page, isMobile }) => {
    test.skip(!isMobile, "접히는 메뉴는 휴대폰만");
    await open(page, "/currencies/USD");
    const menu = page.getByRole("banner").getByRole("button", { name: /메뉴/ });
    await expect(menu).toBeVisible();
    await hydrated(menu);
    await scrollDown(page);
    await visible(page);
    // 눌러도 페이지가 맨 위로 끌려가지 않게 DOM click (스크롤 없이)
    await expect(async () => {
      if ((await menu.getAttribute("aria-expanded")) !== "true") await menu.evaluate((el) => (el as HTMLElement).click());
      await expect(menu).toHaveAttribute("aria-expanded", "true", { timeout: 1000 });
    }).toPass({ timeout: 10_000 });
    await page.evaluate(FRAMES);
    await hidden(page);
    await menu.evaluate((el) => (el as HTMLElement).click());
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await page.evaluate(FRAMES);
    if ((await scrollYNow(page)) >= (await vh(page)) * 0.5) await visible(page);
  });
});

test.describe("나타나고 사라져도 다른 요소 위치 변화 없음", () => {
  for (const path of ["/", "/currencies/USD"]) {
    test(`${path} — 경계 위·아래 문서 높이 · 폭 같음 · 같은 스크롤 자리에서 버튼을 빼도 다른 요소 위치 · 크기 같음`, async ({ page }) => {
      await open(page, path);
      const h = await vh(page);
      const th = h * 0.5;
      // 스크롤에 따라 움직이는 요소(고정 머리글 · 붙는 검색칸 · 시차)가 있어 경계 위·아래는 문서 높이 · 폭만 견줌
      const dims = () => page.evaluate(() => [document.documentElement.scrollHeight, document.documentElement.scrollWidth].join("|"));
      await setY(page, Math.floor(th) - 2);
      await hidden(page);
      const dimBefore = await dims();
      await setY(page, Math.ceil(th) + 2);
      await visible(page);
      await expect.poll(async () => (await btn(page).evaluate((el) => getComputedStyle(el).opacity))).toBe("1");
      expect(await dims(), "나타난 뒤에도 문서 높이 · 폭 같음").toBe(dimBefore);
      // 같은 스크롤 자리에서 버튼만 빼 보면 다른 요소는 그대로(버튼이 자리를 차지하지 않음)
      const snap = () =>
        page.evaluate(() =>
          [...document.querySelectorAll("header, main, h1, footer, section, [data-testid='rate-ticker']")].map((el) => {
            const r = el.getBoundingClientRect();
            return [el.tagName, Math.round(r.top * 10) / 10, Math.round(r.left * 10) / 10, Math.round(r.width * 10) / 10, Math.round(r.height * 10) / 10].join("|");
          }).concat(String(document.documentElement.scrollHeight), String(document.documentElement.scrollWidth)),
        );
      const withBtn = await snap();
      await btn(page).evaluate((el) => ((el as HTMLElement).style.display = "none"));
      await page.evaluate(FRAMES);
      const without = await snap();
      expect(without.length).toBe(withBtn.length);
      // 홈 hero 는 움직이는 그림이라 0.1px 흔들림이 있음 — 1px 이내면 같은 자리
      without.forEach((row, i) => {
        const a = row.split("|");
        const b = (withBtn[i] ?? "").split("|");
        expect(a[0], `요소 ${i}`).toBe(b[0]);
        a.slice(1).forEach((v, j) => expect(Math.abs(Number(v) - Number(b[j + 1])), `요소 ${i}(${a[0]}) 값 ${j}`).toBeLessThanOrEqual(1));
      });
    });
  }
});

test.describe("접근성 — 이름 · 대비 4.5:1", () => {
  test("이름 \"맨 위로\" · 보일 때 색 대비(axe color-contrast) 위반 없음", async ({ page }) => {
    await open(page, "/currencies/USD");
    await scrollDown(page);
    await visible(page);
    await expect.poll(async () => (await btn(page).evaluate((el) => getComputedStyle(el).opacity))).toBe("1");
    await expect(btn(page)).toHaveAccessibleName("맨 위로");
    expect(await btn(page).evaluate((el) => el.tagName)).toBe("BUTTON");
    const r = await new AxeBuilder({ page }).include('[data-testid="back-to-top"]').withRules(["color-contrast", "button-name", "aria-hidden-focus"]).analyze();
    expect(r.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    // 숨김 상태에서도 aria-hidden-focus 위반 없음(숨은 버튼이 초점을 받지 않음)
    await setY(page, 0);
    await hidden(page);
    const r2 = await new AxeBuilder({ page }).include('[data-testid="back-to-top"]').withRules(["aria-hidden-focus"]).analyze();
    expect(r2.violations.map((v) => v.id)).toEqual([]);
  });
});

test.describe("전 폭 — 270 ~ 1600 겹침 · 화면 밖 없음", () => {
  const WIDTHS = [270, 390, 640, 768, 1024, 1440]; // 작업 0505: 경계 폭만
  for (const path of ["/", "/currencies/USD"]) {
    test(`${path} — 폭마다 화면 안 · 띠와 겹침 0 · 간격 16px · 가로 스크롤 없음`, async ({ page, isMobile }) => {
      test.skip(isMobile, "폭을 직접 바꾸므로 한 프로젝트에서만");
      for (const w of WIDTHS) {
        await page.setViewportSize({ width: w, height: 800 });
        await open(page, path);
        await scrollDown(page);
        await visible(page);
        await expect.poll(async () => (await btn(page).evaluate((el) => getComputedStyle(el).opacity))).toBe("1");
        const b = await box(btn(page), `버튼 ${w}`);
        const msg = (s: string) => `폭 ${w}: ${s}`;
        expect(b.x, msg("왼쪽 밖 0")).toBeGreaterThanOrEqual(0);
        expect(b.x + b.width, msg("오른쪽 밖 0")).toBeLessThanOrEqual(w);
        expect(b.y, msg("위 밖 0")).toBeGreaterThanOrEqual(0);
        expect(b.y + b.height, msg("아래 밖 0")).toBeLessThanOrEqual(800);
        expect(Math.min(b.width, b.height), msg("누르는 영역 44 이상")).toBeGreaterThanOrEqual(44);
        if (path === "/") {
          expect(Math.abs(800 - (b.y + b.height) - 16), msg("홈 바닥 16px")).toBeLessThanOrEqual(1);
        } else {
          const t = await box(fixedTicker(page), `띠 ${w}`);
          expect(Math.abs(t.y - (b.y + b.height) - 16), msg("띠 위 16px")).toBeLessThanOrEqual(1);
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), msg("가로 스크롤 없음")).toBe(true);
      }
    });
  }
});
