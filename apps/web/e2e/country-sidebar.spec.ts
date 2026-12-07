// 작업 0361 2단계 — 여행 물가 "싼 곳 · 비슷한 곳 · 비싼 곳" 목록 → 나라 사이드바(1024px 이상) · 바텀 시트(1024px 미만) e2e (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   요구: 나라를 누르면 나라 페이지로 넘어가지 않고 사이드바 · 시트로 연다 · 나라 이름은 HTML 에서 /prices/[code] 링크로 남고 누를 때만 가로챔 ·
//         넓은 화면 오른쪽 420px · 뒤를 덮지 않고 본문을 왼쪽으로 밀어냄(목록 세 칸이 보이고 누를 수 있음 · 좁아지면 한 줄로 쌓임) · 뒤 스크롤 잠그지 않음 ·
//         좁은 화면 아래 78% 시트 · 뒤를 어둡게 덮고 스크롤 잠금 · 바깥 누르면 닫힘 · 연 채로 다른 나라 · ‹ › · "n / 전체" · 내용(경로 · 물가 문장 · 값 · 예산 · 다음으로 볼 것 · 자세히 보기) ·
//         dialog · 포커스 안으로 · 닫으면 누른 곳으로 · Esc · 세 폭 1440 · 900 · 375 · 움직임 모양(모션 A · 옆으로 바뀜)은 @design 이라 여기서 보지 않음 · 움직임 줄이기는 바로
//   기존 표시 그대로: price-bands · price-band-link(목록의 나라 이름 링크 · href /prices/XXX)
//   builder 가 다는 표시(data-testid)
//     country-sidebar          dialog 상자(role="dialog" · 이름에 나라 이름 · 열린 동안만 화면에 있음 · 닫히면 숨김 또는 없음)
//     country-side-backdrop    뒤를 덮는 막 — 시트(1024 미만)에만 · 사이드바에는 없음
//     country-side-close       ✕ 닫기(접근 이름 "닫기") · country-side-prev · country-side-next(‹ ›  접근 이름 "앞 나라" · "다음 나라" · 처음 · 끝에서 disabled) · country-side-pos("n / 전체")
//     country-side-crumb       "여행 물가 › 일본" · country-side-title 물가 문장(나라 페이지 제목 규칙 그대로) · (작업 0397: country-side-answer 한 줄 답은 지움)
//     country-side-value       물가 값(숫자 · 목록의 "물가 N" 과 같음) · country-side-budget "약 N원" 하루 예산 예시
//     country-side-next-card   다음으로 볼 것 카드(2~3장 · 환전은 통화가 있을 때만) · 카드마다 링크 하나
//     country-side-detail      맨 아래 "{나라} 물가 자세히 보기 ›" 링크 → /prices/XXX
//   열린 동안 본문 밀어내기(1024 이상): price-bands 의 오른쪽 끝이 패널 왼쪽(화면 폭 − 420) 안
//   0360 노선 카드 "{나라} 자세히 보기 ›"(route-card-detail)도 이 사이드바를 엶 — 0360 이 합쳐진 뒤에만 돌아감(없으면 건너뜀)
import { type Locator, type Page, expect, test } from "@playwright/test";
import { hydrated } from "./helpers";
import { forceDefaultHero } from "./default-hero";

test.beforeEach(async ({ page }) => {
  await forceDefaultHero(page);
});

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const links = (page: Page) => tid(page, "price-bands").locator('[data-testid="price-band-link"]');
const side = (page: Page) => tid(page, "country-sidebar");
const box = async (loc: Locator) => {
  const b = await loc.boundingBox();
  if (!b) throw new Error("화면에 없음");
  return b;
};
const SIDE_W = 420;

async function open(page: Page, width = 1440, height = 900) {
  await page.emulateMedia({ reducedMotion: "reduce" }); // 크기 · 위치는 움직임이 끝난 모양으로 잼(모양은 @design)
  await page.setViewportSize({ width, height });
  await page.goto("/prices");
  await expect(tid(page, "price-bands")).toBeVisible();
  await hydrated(links(page).first());
}
/** 열기: DOM 클릭(Playwright 마우스 클릭은 누르기 전에 페이지를 먼저 움직임 · 0356 에서 확인) — 하이드레이션 전 클릭은 링크 이동이라 열릴 때까지 확인 */
async function openAt(page: Page, i = 0) {
  const link = links(page).nth(i);
  await link.scrollIntoViewIfNeeded();
  await link.evaluate((el) => (el as HTMLElement).click());
  await expect(side(page)).toBeVisible();
  return link;
}

test.describe("넓은 화면 1440 — 오른쪽 420px · 뒤를 덮지 않고 밀어냄 · 스크롤 안 잠금 (작업 0361)", () => {
  test.beforeEach(async ({ page }) => {
    await open(page, 1440);
  });

  test("크기 · 자리: 오른쪽 끝에 붙은 폭 420px · 화면 높이 전체", async ({ page }) => {
    await openAt(page);
    const [b, vp] = [await box(side(page)), page.viewportSize()!];
    expect(Math.abs(b.width - SIDE_W)).toBeLessThanOrEqual(1);
    expect(Math.abs(b.x + b.width - vp.width)).toBeLessThanOrEqual(1);
    expect(b.y).toBeLessThanOrEqual(1);
    expect(b.height).toBeGreaterThanOrEqual(vp.height - 1);
  });

  test("본문을 왼쪽으로 밀어냄: 열린 동안 목록(price-bands)이 패널 왼쪽 안에 · 목록 세 칸이 모두 보임 · 닫으면 원래 자리", async ({ page }) => {
    const before = await box(tid(page, "price-bands"));
    await openAt(page);
    const [open_, panel, vp] = [await box(tid(page, "price-bands")), await box(side(page)), page.viewportSize()!];
    await expect.poll(async () => (await box(tid(page, "price-bands"))).x + (await box(tid(page, "price-bands"))).width, { message: "목록 오른쪽 끝이 패널 왼쪽 안" }).toBeLessThanOrEqual(panel.x + 1);
    expect(open_.x, "목록 왼쪽은 화면 안").toBeGreaterThanOrEqual(0);
    // 목록 나라 링크가 모두 패널에 가려지지 않음(오른쪽 끝이 패널 왼쪽 이하)
    for (const l of await links(page).all()) {
      const b = await l.boundingBox();
      if (b && b.width > 0) expect(b.x + b.width, "링크가 패널 밑으로 들어감").toBeLessThanOrEqual(panel.x + 1);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), "가로 넘침").toBeLessThanOrEqual(0);
    await page.keyboard.press("Escape");
    await expect(side(page)).toBeHidden();
    await expect.poll(async () => Math.abs((await box(tid(page, "price-bands"))).width - before.width)).toBeLessThanOrEqual(1);
    expect(vp.width).toBe(1440);
  });
});

test.describe("좁은 화면 — 아래 78% 시트 · 뒤를 덮고 스크롤 잠금 · 바깥 누르면 닫힘 (작업 0361)", () => {
  for (const [w, h] of [[900, 900], [375, 812]] as const) {
    test(`${w}px — 시트: 폭 전체 · 화면 아래에 붙은 높이 78% · 어두운 막 · 바깥을 누르면 닫힘`, async ({ page }) => {
      await open(page, w, h);
      await openAt(page, 0);
      const [b, vp] = [await box(side(page)), page.viewportSize()!];
      expect(b.width).toBeGreaterThanOrEqual(vp.width - 1);
      expect(Math.abs(b.y + b.height - vp.height), "아래에 붙음").toBeLessThanOrEqual(1);
      expect(Math.abs(b.height - vp.height * 0.78), "높이 78%").toBeLessThanOrEqual(2);
      await expect(tid(page, "country-side-backdrop")).toBeVisible();
      await page.mouse.click(vp.width / 2, 10); // 시트 위쪽 막
      await expect(side(page)).toBeHidden();
    });

    test(`${w}px — 시트: Tab 이 밖으로 나가지 않음(모달) · ‹ › · 한 줄로 쌓인 목록이 시트 안에서 넘치지 않음`, async ({ page }) => {
      await open(page, w, h);
      await openAt(page, 0);
      for (let i = 0; i < 30; i++) {
        await page.keyboard.press("Tab");
        expect(await side(page).evaluate((el) => el.contains(document.activeElement)), `Tab ${i + 1}번째`).toBe(true);
      }
      expect(await side(page).evaluate((el) => el.scrollWidth - el.clientWidth), "시트 안 가로 넘침").toBeLessThanOrEqual(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), "페이지 가로 넘침").toBeLessThanOrEqual(0);
    });
  }

  test("경계: 1024px 는 사이드바(막 없음) · 1023px 는 시트(막 있음)", async ({ page }) => {
    await open(page, 1024, 900);
    await openAt(page, 0);
    await expect(tid(page, "country-side-backdrop")).toHaveCount(0);
    expect(Math.abs((await box(side(page))).width - SIDE_W)).toBeLessThanOrEqual(1);
    await page.keyboard.press("Escape");
    await expect(side(page)).toBeHidden();
    await page.setViewportSize({ width: 1023, height: 900 });
    await openAt(page, 0);
    await expect(tid(page, "country-side-backdrop")).toBeVisible();
    expect(Math.abs((await box(side(page))).width - 1023)).toBeLessThanOrEqual(1);
  });
});

test.describe("접근성 · 움직임 (작업 0361)", () => {
  test("열면 포커스가 사이드바 안 · Esc 로 닫으면 누른 나라 링크로 돌아옴 · ✕ 도 같음", async ({ page }) => {
    await open(page, 1440);
    const link = await openAt(page, 2);
    expect(await side(page).evaluate((el) => el.contains(document.activeElement))).toBe(true);
    await page.keyboard.press("Escape");
    await expect(side(page)).toBeHidden();
    await expect(link).toBeFocused();
    await openAt(page, 2);
    await tid(page, "country-side-close").click();
    await expect(side(page)).toBeHidden();
    await expect(link).toBeFocused();
  });

  test("사이드바 안 글을 눌러도 Esc 로 닫힘 (포커스가 body 로 가도)", async ({ page }) => {
    await open(page, 1440);
    await openAt(page, 0);
    await tid(page, "country-side-crumb").click();
    await page.keyboard.press("Escape");
    await expect(side(page)).toBeHidden();
  });

  test("움직임 줄이기: 누르자마자 최종 크기로 열림(1ms 넘는 진행 중 움직임 없음) · 닫으면 바로", async ({ page }) => {
    await open(page, 1440);
    await openAt(page);
    const running = await page.evaluate(() => document.getAnimations().filter((a) => a.effect && Number(a.effect.getComputedTiming().duration) > 1 && a.effect.getComputedTiming().iterations !== Number.POSITIVE_INFINITY && a.playState === "running").length);
    expect(running).toBe(0);
    expect(Math.abs((await box(side(page))).width - SIDE_W)).toBeLessThanOrEqual(1);
    await page.keyboard.press("Escape");
    await expect(side(page)).toBeHidden({ timeout: 300 });
  });

  test("움직임 있음: 열린 뒤 2초 안에 내용이 보이고 닫으면 2초 안에 사라지며 포커스가 누른 링크로 (모양은 @design)", async ({ page }) => {
    await open(page, 1440);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const link = links(page).nth(1);
    await link.scrollIntoViewIfNeeded();
    await link.evaluate((el) => (el as HTMLElement).click());
    await expect(tid(page, "country-side-crumb")).toBeVisible({ timeout: 2000 });
    await page.keyboard.press("Escape");
    await expect(side(page)).toBeHidden({ timeout: 2000 });
    await expect(link).toBeFocused();
  });
});

test.describe("세 폭 1440 · 1100 · 1024 · 900 · 375 — 목록이 찌그러지지 않고 겹치지 않음 (작업 0361 · 중간 폭 확인)", () => {
  for (const [w, h] of [[1440, 900], [1100, 900], [1024, 900], [900, 900], [375, 812]] as const) {
    test(`${w}px — 열린 채 가로 넘침 없음 · 패널이 목록 링크를 덮지 않음(사이드바) · 링크 폭이 충분 · ‹ › ✕ 누르는 자리`, async ({ page }) => {
      await open(page, w, h);
      await openAt(page, 1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${w}px 가로 넘침`).toBeLessThanOrEqual(0);
      const panel = await box(side(page));
      if (w >= 1024) {
        // 사이드바: 목록 링크는 모두 패널 왼쪽 · 칸이 쌓여도 링크 폭은 충분(찌그러지지 않음)
        const widths: number[] = [];
        for (const l of await links(page).all()) {
          const b = await l.boundingBox();
          if (!b || b.width === 0) continue;
          expect(b.x + b.width, `${w}px 링크가 패널 밑`).toBeLessThanOrEqual(panel.x + 1);
          widths.push(b.width);
        }
        // 작업 0496: 줄 아래 글이 "물가 N" 으로 짧아져 링크(블록)가 이름 폭만큼만 됨 — 두 글자 나라 이름(약 42px)이 가장 좁은 정상 값 · 찌그러짐은 아래에서 잘림 · 여러 줄 쌓임으로 봄
        expect(Math.min(...widths), `${w}px 가장 좁은 링크 폭`).toBeGreaterThanOrEqual(40);
        for (const l of await links(page).all()) expect(await l.evaluate((e) => e.scrollWidth <= e.clientWidth + 1 && e.getBoundingClientRect().height < 80), `${w}px 링크 글이 잘리거나 여러 줄로 쌓이지 않음`).toBe(true);
        // 같은 쪽에 있는 위쪽 노선 카드 · 자도 밀려 줄어든 폭 안에서 잘리지 않음 (사이드바가 본문을 밀면 노선 카드 폭도 같이 줄어듦 · 휴대폰 규칙은 화면 폭 760 이하라 이 폭에서는 안 걸림)
        const clipped = await tid(page, "route-card").evaluate((card) => {
          const c = card.getBoundingClientRect();
          return [...card.querySelectorAll("*")].filter((e) => (e.textContent ?? "").trim() !== "" && e.children.length === 0 && e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().right > c.right + 1).map((e) => `${(e.textContent ?? "").trim().slice(0, 16)}(+${Math.round(e.getBoundingClientRect().right - c.right)}px)`);
        });
        expect(clipped, `${w}px 노선 카드 안 글이 카드 오른쪽 밖으로 잘림`).toEqual([]);
        const routeBox = await box(tid(page, "route-card"));
        expect(routeBox.x + routeBox.width, `${w}px 노선 카드가 패널 밑으로 들어감`).toBeLessThanOrEqual(panel.x + 1);
        // 목록의 칸(구간) 상자가 서로 겹치지 않음
        const secs = await tid(page, "price-bands").locator("section").evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }));
        for (let i = 0; i < secs.length; i++) for (let j = i + 1; j < secs.length; j++) {
          const ox = Math.min(secs[i].x + secs[i].w, secs[j].x + secs[j].w) - Math.max(secs[i].x, secs[j].x);
          const oy = Math.min(secs[i].y + secs[i].h, secs[j].y + secs[j].h) - Math.max(secs[i].y, secs[j].y);
          expect(ox > 2 && oy > 2, `${w}px 칸 ${i + 1} · ${j + 1} 겹침`).toBe(false);
        }
      } else {
        expect(panel.width).toBeGreaterThanOrEqual(w - 1);
      }
      if (w <= 390) {
        for (const id of ["country-side-prev", "country-side-next", "country-side-close"]) {
          const b = await box(tid(page, id));
          expect(b.height, `${id} 높이 44px`).toBeGreaterThanOrEqual(44);
          expect(b.width, `${id} 폭 44px`).toBeGreaterThanOrEqual(44);
        }
      }
    });
  }
});

test.describe("0360 노선 카드 버튼 연결 (작업 0361)", () => {
  /** 가로 카드 · 세로 목록 둘 다 DOM 에 있고 폭에 따라 하나만 보임 */
  const visibleDetail = (page: Page) => tid(page, "route-card-detail").filter({ visible: true });

  for (const [w, h] of [[1440, 900], [375, 812]] as const) {
    test(`${w}px — 노선 카드 '{나라} 자세히 보기 ›' 를 누르면 같은 사이드바(시트)가 열리고 주소 그대로 · 닫으면 그 버튼으로 포커스 · HTML 링크는 나라 페이지`, async ({ page }) => {
      await open(page, w, h);
      const detail = visibleDetail(page);
      await expect(detail).toHaveCount(1);
      const href = await detail.getAttribute("href");
      expect(href).toMatch(/^\/prices\/[A-Z]{3}$/);
      await detail.scrollIntoViewIfNeeded();
      await detail.evaluate((el) => (el as HTMLElement).click());
      await expect(side(page)).toBeVisible();
      await expect(page).toHaveURL(/\/prices\/?$/);
      await expect(tid(page, "country-side-detail")).toHaveAttribute("href", new RegExp(`${href}/?$`));
      await expect(side(page), "사이드바 이름에 그 나라").toHaveAccessibleName(/\S/);
      if (w >= 1024) await expect(tid(page, "country-side-backdrop")).toHaveCount(0);
      else await expect(tid(page, "country-side-backdrop")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(side(page)).toBeHidden();
      await expect(detail, "닫으면 누른 노선 카드 버튼으로 포커스").toBeFocused();
    });
  }
});
