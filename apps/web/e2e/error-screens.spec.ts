// 작업 0407 — 오류별 사용자 화면 e2e: 1번 없는 주소(404) · 3번 화면 오류 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   작업 문서: .agents/specs/0407-error-screens/ · 구조: sdd.md
//
//   DOM 계약 (이 테스트의 가정 — 다르면 lead 에게 알려 맞춤)
//     안내판 [data-testid="error-board"] — aria-hidden="true" · 칸 [data-testid="error-board-cell"] 하나에 글자 하나 (1번 "4" "0" "4" · 3번 "오" "류")
//     메인 영역(main)의 제목 h1 이 뜻을 전함 · 안내판은 h1 위
//     1번: 제목 "찾는 페이지가 없습니다"(줄 나눔 허용) · 설명 "주소가 바뀌었거나 잘못 입력되었을 수 있습니다." · 링크 다섯(main 안): 여행 타이밍 /flights · 오늘 환율 / · 통화 /currencies · 여행 물가 /prices · 직구 계산 /calc (각 글 "… ›")
//     3번: 제목 "네트워크가 정상적이지 않습니다" · 설명 "다시 불러오거나 아래 메뉴에서 다른 화면을 이용해 주십시오." · 버튼 "다시 불러오기"(누르면 새로 고침) · 같은 링크 다섯 · 메뉴 띠 · 바닥 띠
//   화면 오류 흉내: 화면 코드가 하이드레이션 중에 멈추게 Number.prototype.toLocaleString 을 DOMContentLoaded 뒤 던지게 만듦(홈 · 직구 계산 · 여행 물가가 숫자를 그리며 부름) — 정적 사이트라 그 밖에 화면 코드를 멈출 방법이 없음
//   문구는 사용자 결정 그대로(구어체 금지) — 한 글자도 바꾸지 않음
import { type Page, expect, test } from "@playwright/test";

const LINKS: [string, string][] = [
  ["여행 타이밍", "/flights"],
  ["오늘 환율", "/"],
  ["통화", "/currencies"],
  ["여행 물가", "/prices"],
  ["직구 계산", "/calc"],
];
const MISSING = ["/no-such-page", "/currencies/ZZZ", "/prices/ZZZ", "/calc/old-address", "/flights/old/path"];
const ERR_TITLE = "네트워크가 정상적이지 않습니다";
const ERR_LEAD = "다시 불러오거나 아래 메뉴에서 다른 화면을 이용해 주십시오.";
const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const flat = (s: string) => s.replace(/\s+/g, " ").trim();

/** 화면 코드가 하이드레이션 중에 멈추게 — 서버가 그린 HTML 은 그대로 오고, 브라우저가 그리기 시작하면 던짐 */
async function breakRender(page: Page) {
  await page.addInitScript(() => {
    const orig = Number.prototype.toLocaleString;
    let broken = false;
    Number.prototype.toLocaleString = function (...a: Parameters<typeof orig>) {
      if (broken) throw new Error("흉내 낸 화면 오류");
      return orig.apply(this, a);
    };
    window.addEventListener("DOMContentLoaded", () => {
      broken = true;
    });
  });
}

async function noOverflow(page: Page) {
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
}

/** 안내판 · 제목 · 링크가 서로 겹치지 않고 화면 안에 있음 */
async function layoutOk(page: Page) {
  const r = await page.evaluate(() => {
    const box = (el: Element | null) => {
      const b = el?.getBoundingClientRect();
      return b ? { top: b.top + scrollY, bottom: b.bottom + scrollY, left: b.left, right: b.right } : null;
    };
    const main = document.querySelector("main");
    return {
      vw: document.documentElement.clientWidth,
      board: box(document.querySelector('[data-testid="error-board"]')),
      h1: box(main?.querySelector("h1") ?? null),
      links: [...(main?.querySelectorAll("a") ?? [])].map((a) => box(a)),
    };
  });
  expect(r.board, "안내판").not.toBeNull();
  expect(r.h1, "제목").not.toBeNull();
  expect(r.board!.bottom, "안내판은 제목 위(겹치지 않음)").toBeLessThanOrEqual(r.h1!.top + 0.5);
  expect(r.board!.left, "안내판 왼쪽이 화면 안").toBeGreaterThanOrEqual(0);
  expect(r.board!.right, "안내판 오른쪽이 화면 안").toBeLessThanOrEqual(r.vw + 0.5);
  for (const l of r.links) {
    expect(l!.top, "링크는 제목 아래").toBeGreaterThanOrEqual(r.h1!.bottom - 0.5);
    expect(l!.right, "링크가 화면 안").toBeLessThanOrEqual(r.vw + 0.5);
  }
}

test.describe("1번 없는 주소 — 404 (작업 0407)", () => {
  for (const path of MISSING) {
    test(`${path} — 404 상태 · 안내판 4 0 4(aria-hidden) · 제목 · 설명`, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status(), "상태 번호").toBe(404);
      const board = tid(page, "error-board");
      await expect(board).toHaveCount(1);
      await expect(board).toHaveAttribute("aria-hidden", "true");
      expect(await tid(page, "error-board-cell").allInnerTexts()).toEqual(["4", "0", "4"]);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      expect(flat(await page.getByRole("heading", { level: 1 }).innerText())).toBe("찾는 페이지가 없습니다");
      await expect(page.locator("main")).toContainText("주소가 바뀌었거나 잘못 입력되었을 수 있습니다.");
      await expect(page).toHaveTitle(/없는 페이지/);
      const robots = await page.locator('meta[name="robots"]').evaluateAll((ms) => ms.map((m) => m.getAttribute("content") ?? ""));
      expect(robots.length > 0 && robots.every((c) => /noindex/.test(c)), "robots 표시가 모두 noindex").toBe(true);
    });
  }

  test("안내판은 읽는 도구에서 보이지 않음 — 접근성 트리에 4 0 4 가 없고 제목이 뜻을 전함", async ({ page }) => {
    await page.goto("/no-such-page");
    await expect(page.getByRole("heading", { level: 1, name: /찾는 페이지가\s*없습니다/ })).toBeVisible();
    expect(await page.locator('main :is(h1, p, a)').allInnerTexts().then((t) => t.join(" "))).not.toMatch(/\b404\b|4\s0\s4/);
    expect(await page.locator('main [aria-hidden="true"] [data-testid="error-board-cell"]').count()).toBe(3);
  });

  test("링크 다섯 — 메인 영역 안 · 순서 · 주소 · 글(› 포함) · 누르면 이동", async ({ page }) => {
    await page.goto("/no-such-page");
    const links = page.locator("main").getByRole("link");
    await expect(links).toHaveCount(5);
    expect(await links.evaluateAll((as) => as.map((a) => a.getAttribute("href")))).toEqual(LINKS.map(([, h]) => h));
    expect((await links.allInnerTexts()).map(flat)).toEqual(LINKS.map(([l]) => `${l} ›`));
    await links.nth(3).click();
    await expect(page).toHaveURL(/\/prices\/?$/);
  });

  test("메뉴 띠 · 바닥 띠 · 공통 바닥 글(소개 링크)이 그대로 있음 · 본문 바로가기 대상 main", async ({ page }) => {
    await page.goto("/no-such-page");
    await expect(page.locator("main#main")).toHaveCount(1);
    await expect(page.getByRole("navigation").first()).toBeVisible();
    await expect(page.locator("footer").getByRole("link", { name: "출처 전체 · 판단 기준", exact: true })).toHaveAttribute("href", "/about");
  });

  test("안내판은 처음 한 번만 넘어가고 끝남 — 3.5초 뒤 움직이는 애니메이션 없음 · 글자는 처음부터 최종 글자", async ({ page }) => {
    await page.goto("/no-such-page");
    expect(await tid(page, "error-board-cell").allInnerTexts(), "시작 직후에도 최종 글자").toEqual(["4", "0", "4"]);
    await page.waitForTimeout(3500);
    // 바닥 환율 띠(.rt-track)는 원래 끝없이 흐르므로 안내판 안의 애니메이션만 봄
    const running = await tid(page, "error-board").evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length);
    expect(running, "안내판 애니메이션이 끝남").toBe(0);
    expect(await tid(page, "error-board-cell").allInnerTexts()).toEqual(["4", "0", "4"]);
  });

  test("움직임 줄이기 — 애니메이션 없이 바로 최종 모양", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/no-such-page");
    const n = await tid(page, "error-board-cell").evaluateAll((cells) => cells.flatMap((c) => c.getAnimations({ subtree: true })).filter((a) => a.playState === "running").length);
    expect(n, "넘어가는 애니메이션 없음").toBe(0);
    expect(await tid(page, "error-board-cell").allInnerTexts()).toEqual(["4", "0", "4"]);
  });

  test("넘어가는 동안 제목 · 링크 위치가 움직이지 않음 (칸 크기 고정)", async ({ page }) => {
    await page.goto("/no-such-page");
    const at = () => page.evaluate(() => [document.querySelector("main h1"), ...document.querySelectorAll("main a")].map((e) => Math.round((e!.getBoundingClientRect().top + scrollY) * 10) / 10));
    const first = await at();
    for (const ms of [300, 700, 1500, 3000]) {
      await page.waitForTimeout(ms);
      expect(await at(), `${ms}ms 뒤`).toEqual(first);
    }
  });

  for (const w of [320, 390, 768, 1280]) {
    test(`폭 ${w}px — 가로 넘침 0 · 안내판 · 제목 · 링크가 겹치지 않고 화면 안`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 800 });
      await page.goto("/no-such-page");
      expect(await noOverflow(page)).toBeLessThanOrEqual(0);
      await layoutOk(page);
    });
  }
});

test.describe("3번 화면 오류 — error 화면 (작업 0407)", () => {
  test.beforeEach(async ({ page }) => {
    await breakRender(page);
  });

  for (const path of ["/", "/calc", "/prices"]) {
    test(`${path} — 화면 코드가 멈추면 원문 그대로: 안내판 오 류 · 제목 · 설명 · 버튼`, async ({ page }) => {
      await page.goto(path);
      const board = tid(page, "error-board");
      await expect(board).toHaveCount(1, { timeout: 10_000 });
      await expect(board).toHaveAttribute("aria-hidden", "true");
      expect(await tid(page, "error-board-cell").allInnerTexts()).toEqual(["오", "류"]);
      const h1 = page.getByRole("heading", { level: 1 });
      await expect(h1).toHaveCount(1);
      expect(flat(await h1.innerText())).toBe(ERR_TITLE);
      await expect(page.locator("main")).toContainText(ERR_LEAD);
      expect(flat(await page.locator("main p").first().innerText())).toBe(ERR_LEAD);
      await expect(page.getByRole("button", { name: "다시 불러오기" })).toHaveCount(1);
      // 영어 기본 화면은 사라짐
      await expect(page.getByText(/This page couldn.t load|Application error|Reload to try again/)).toHaveCount(0);
    });
  }

  test("숫자 · 자료를 보여 주지 않음 — 제목 · 설명 · 버튼 · 링크 · 메뉴 · 바닥 글자만", async ({ page }) => {
    await page.goto("/calc");
    await expect(tid(page, "error-board")).toHaveCount(1, { timeout: 10_000 });
    const main = flat(await page.locator("main").innerText());
    expect(main).not.toMatch(/\d/); // 안내판은 숨김(글자 "오 류") · 본문에 숫자 없음
    expect(main).not.toMatch(/원\/|환율 \d|%/);
  });

  test("링크 다섯 — 1번과 같은 순서 · 주소 · 글 · 메뉴 띠와 바닥 띠가 있음", async ({ page }) => {
    await page.goto("/prices");
    await expect(tid(page, "error-board")).toHaveCount(1, { timeout: 10_000 });
    const links = page.locator("main").getByRole("link");
    expect(await links.evaluateAll((as) => as.map((a) => a.getAttribute("href")))).toEqual(LINKS.map(([, h]) => h));
    expect((await links.allInnerTexts()).map(flat)).toEqual(LINKS.map(([l]) => `${l} ›`));
    await expect(page.getByRole("navigation").first()).toBeVisible(); // 메뉴 띠 그대로
    await expect(page.locator("footer").first()).toBeVisible(); // 바닥 띠
  });

  test("다시 불러오기 — 누르면 페이지가 새로 불러와짐(브라우저 메모리의 표시가 사라짐)", async ({ page }) => {
    await page.goto("/calc");
    const button = page.getByRole("button", { name: "다시 불러오기" });
    await expect(button).toBeVisible({ timeout: 10_000 });
    await page.evaluate(() => {
      (window as unknown as { __before: number }).__before = 1;
    });
    await Promise.all([page.waitForEvent("load"), button.click()]);
    expect(await page.evaluate(() => (window as unknown as { __before?: number }).__before), "새로 불러와 표시가 사라짐").toBeUndefined();
  });

  test("키보드로 버튼에 초점이 가고 둘레 선이 보임 · 버튼 크기 44px 이상(휴대폰 누르기)", async ({ page }) => {
    await page.goto("/calc");
    const button = page.getByRole("button", { name: "다시 불러오기" });
    await expect(button).toBeVisible({ timeout: 10_000 });
    const b = await button.boundingBox();
    expect(b!.height, "높이").toBeGreaterThanOrEqual(44);
    expect(b!.width, "너비").toBeGreaterThanOrEqual(44);
    await button.focus();
    const ring = await button.evaluate((el) => {
      const s = getComputedStyle(el);
      return { outline: parseFloat(s.outlineWidth) > 0 && s.outlineStyle !== "none", shadow: s.boxShadow !== "none" };
    });
    expect(ring.outline || ring.shadow, "초점 둘레 선").toBe(true);
  });

  for (const w of [320, 390, 1280]) {
    test(`폭 ${w}px — 가로 넘침 0 · 안내판 · 제목 · 버튼 · 링크가 겹치지 않고 화면 안`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 800 });
      await page.goto("/calc");
      await expect(tid(page, "error-board")).toHaveCount(1, { timeout: 10_000 });
      expect(await noOverflow(page)).toBeLessThanOrEqual(0);
      await layoutOk(page);
      const btn = await page.getByRole("button", { name: "다시 불러오기" }).boundingBox();
      const h1 = await page.getByRole("heading", { level: 1 }).boundingBox();
      expect(btn!.y, "버튼은 제목 아래").toBeGreaterThanOrEqual(h1!.y + h1!.height - 0.5);
      expect(btn!.x + btn!.width, "버튼이 화면 안").toBeLessThanOrEqual(w + 0.5);
    });
  }
});
