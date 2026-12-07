// 작업 0436 — 12월 동남아 두 장: C 엽서 묶음 · A 출발 안내판 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   값은 빌드 때 받은 것 — 숫자는 고정하지 않고 모양만 · 받지 않는 통화(다낭 VND · 세부 PHP)는 "—" + 낭독 "값 없음"
//   0437: 21곳 검색 · 넷째 칸 "12월 항공권" · 없는 값 "—" + 안내 한 줄 · 문구 두 곳
//   builder 표시: sea-card · sea-search · sea-go · sea-sub · sea-chip(data-city) · sea-facts · sea-postcard(data-city · data-front) · sea-announce · sea-board · sea-board-row(data-code) · sea-rate
import { type Locator, type Page, expect, test } from "@playwright/test";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const IN = "2026-12-10T12:00:00+09:00";
const CHIPS = ["방콕", "다낭", "세부", "발리"];
const CODES = ["BKK", "DAD", "DPS", "KUL", "CEB", "SIN"];
const chip = (page: Page, city: string) => page.locator(`[data-testid="sea-chip"][data-city="${city}"]`);
const front = (page: Page) => page.locator('[data-testid="sea-postcard"][data-front="true"]');

const open = async (page: Page, id: "card" | "board" = "card", reduced = false) => {
  if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install({ time: new Date(IN) });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  await page.locator(`[data-testid="hero-tab"][data-slide="${id}"]`).click();
  await page.waitForTimeout(600);
};
/** 이름 · 값이 낭독기에 한 번만 읽히는지 볼 때 — aria-hidden 을 뺀 글 */
const spoken = (loc: Locator) =>
  loc.evaluate((el) => {
    const c = el.cloneNode(true) as HTMLElement;
    c.querySelectorAll('[aria-hidden="true"]').forEach((x) => x.remove());
    return (c.textContent ?? "").replace(/\s+/g, " ").trim();
  });
const heroH = async (page: Page) => (await tid(page, "hero-carousel").boundingBox())?.height ?? Number.NaN;

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("flapfx:intro-off", "1"));
});

test.describe("C 엽서 장 — 왼쪽 문구 · 입력 · 칩 · 숫자 칸", () => {
  test("제목 · 한 줄 · 출처 · 입력칸 · 안내 · 칩 네 개(국기) @wide", async ({ page }) => {
    await open(page);
    const c = tid(page, "sea-card");
    await expect(c.getByRole("heading", { level: 1 })).toHaveText("12월엔 동남아로.");
    await expect(c).toContainText("도시를 누르면 엽서가 바뀝니다.");
    await expect(c).toContainText("세계은행 물가 수준");
    await expect(tid(page, "sea-search")).toHaveAttribute("placeholder", "동남아 도시 검색");
    await expect(tid(page, "sea-sub")).toHaveText("동남아 도시 항공권, 나라별 환율 · 물가까지");
    expect(await tid(page, "sea-chip").evaluateAll((els) => els.map((e) => e.getAttribute("data-city")))).toEqual(CHIPS);
    for (const city of CHIPS) await expect(chip(page, city)).toHaveAccessibleName(new RegExp(city));
    await expect(tid(page, "sea-facts")).toContainText("오늘 환율");
    await expect(tid(page, "sea-facts")).toContainText("1만원이면");
  });

  test("기본 hero 와 testid 가 겹치지 않음 @wide", async ({ page }) => {
    await open(page);
    for (const id of ["hero-search", "hero-chip", "hero-facts", "hero-pass"]) await expect(tid(page, "sea-card").locator(`[data-testid="${id}"]`)).toHaveCount(0);
  });

  test("칩 누름(Enter · Space) — 그 도시 엽서가 맨 앞 · 눌림 표시 · 초점은 칩에 · 알림 한 줄 @wide", async ({ page }) => {
    await open(page);
    for (const [city, key] of [["다낭", "Enter"], ["발리", "Space"], ["방콕", "Enter"]] as const) {
      await chip(page, city).focus();
      await page.keyboard.press(key);
      await expect(front(page)).toHaveAttribute("data-city", city, { timeout: 4_000 });
      await expect(front(page)).toHaveCount(1);
      await expect(chip(page, city)).toBeFocused();
      await expect(chip(page, city)).toHaveAttribute("aria-pressed", "true");
      await expect(tid(page, "sea-facts")).toContainText(city);
      const say = tid(page, "sea-announce");
      await expect(say).toHaveAttribute("aria-live", "polite");
      await expect(say).toContainText(city);
      await expect(say).toContainText("환율");
      expect(((await say.textContent()) ?? "").length, "한 줄만").toBeLessThan(60);
    }
  });

  test("숫자 칸 전체는 aria-live 가 아님 — 장 안의 알림 자리는 sea-announce 하나 @wide", async ({ page }) => {
    await open(page);
    const live = await tid(page, "sea-card").evaluate((el) => [...el.querySelectorAll('[aria-live]:not([aria-live="off"]), [role="status"]')].map((x) => x.getAttribute("data-testid")));
    expect(live).toEqual(["sea-announce"]);
  });

  test("받지 않는 통화(다낭) — 환율 자리에 숫자를 지어내지 않음 @wide", async ({ page }) => {
    await open(page);
    await chip(page, "다낭").click();
    await expect(tid(page, "sea-fact-rate")).not.toHaveText(/\d/);
    await expect(front(page)).toHaveAttribute("data-city", "다낭", { timeout: 4_000 });
    await expect(front(page)).toContainText("—");
    expect(await spoken(front(page))).toContain("값 없음");
  });

  test("엽서 — 빈 article · section 없음 · 장식은 aria-hidden · 앞 엽서에 도시 · 1만원이면 · 물가(한국 100) · 90일 @wide", async ({ page }) => {
    await open(page);
    await expect(front(page)).toHaveAttribute("data-city", "방콕");
    const text = await spoken(front(page));
    for (const part of ["방콕", "태국", "1만원이면", "물가", "90일"]) expect(text, part).toContain(part);
    const empty = await tid(page, "sea-card").evaluate((el) =>
      [...el.querySelectorAll("article, section")].filter((x) => {
        if (x.closest('[aria-hidden="true"]')) return false;
        const c = x.cloneNode(true) as HTMLElement;
        c.querySelectorAll('[aria-hidden="true"]').forEach((y) => y.remove());
        return !(c.textContent ?? "").trim();
      }).length,
    );
    expect(empty).toBe(0);
  });

  test("움직임 줄이기 — 칩을 누르면 바로(0.15초 안) 그 엽서가 앞 · 저절로 넘어가지 않음 @wide", async ({ page }) => {
    await open(page, "card", true);
    await chip(page, "세부").click();
    await expect(front(page)).toHaveAttribute("data-city", "세부", { timeout: 150 });
    await page.waitForTimeout(4_500);
    await expect(front(page)).toHaveAttribute("data-city", "세부");
  });

  test("칩을 눌러 엽서가 넘어가도 hero 높이 변화 0", async ({ page }) => {
    await open(page);
    const before = await heroH(page);
    for (const city of ["다낭", "세부", "발리", "방콕"]) {
      await chip(page, city).click();
      for (const wait of [100, 900]) {
        await page.waitForTimeout(wait);
        expect(Math.abs((await heroH(page)) - before), `${city} +${wait}ms`).toBeLessThanOrEqual(0.5);
      }
    }
  });
});

const pickCity = async (page: Page, city: string) => {
  await tid(page, "sea-search").fill(city);
  await expect(page.getByRole("option", { name: new RegExp(city) }).first()).toBeVisible();
  await tid(page, "sea-search").press("Enter");
  await expect(tid(page, "sea-facts-title")).toContainText(city);
  await page.waitForTimeout(900);
};
const facts = (page: Page) => tid(page, "sea-facts");
const note = (page: Page) => tid(page, "sea-facts-note");

test.describe("0437 — 동남아 도시 전부 검색", () => {
  test('"동남아" → 21곳 · aria-controls · 화살표로 끝까지 가도 활성 항목이 목록 안에 보임', async ({ page }) => {
    await open(page);
    const input = tid(page, "sea-search");
    await input.fill("동남아");
    const list = tid(page, "sea-card").getByRole("listbox");
    await expect(list.getByRole("option")).toHaveCount(21);
    await expect(input).toHaveAttribute("aria-controls", (await list.getAttribute("id")) ?? "목록 id 없음");
    for (let i = 0; i < 21; i++) {
      await input.press("ArrowDown");
      const out = await list.evaluate((el) => {
        const a = el.querySelector('[role="option"][aria-selected="true"]');
        if (!a) return 999;
        const [l, r] = [el.getBoundingClientRect(), a.getBoundingClientRect()];
        return Math.max(l.top - r.top, r.bottom - l.bottom);
      });
      expect(out, `${i + 1}번째`).toBeLessThanOrEqual(1);
    }
  });

  test("치앙마이 — 방콕 엽서가 앞(글 그대로) · 제목 · 태국 기준 · 칩 눌림 없음 · 알림 한 줄 @wide @critical", async ({ page }) => {
    await open(page);
    await expect(facts(page)).toContainText("태국 기준");
    await chip(page, "발리").click();
    await expect(front(page)).toHaveAttribute("data-city", "발리", { timeout: 4_000 });
    await pickCity(page, "치앙마이");
    await expect(front(page)).toHaveAttribute("data-city", "방콕", { timeout: 4_000 });
    await expect(front(page)).not.toContainText("치앙마이");
    await expect(tid(page, "sea-postcard")).toHaveCount(6);
    await expect(tid(page, "sea-facts-title")).toHaveText("태국 치앙마이");
    await expect(tid(page, "sea-facts-base")).toHaveText("태국 기준");
    await expect(tid(page, "sea-card").locator('[data-testid="sea-chip"][aria-pressed="true"]')).toHaveCount(0);
    await expect(tid(page, "sea-announce")).toContainText("치앙마이");
  });

  test("안내는 알림 한 줄에 함께 · 숫자 칸 전체는 live 아님 · 장 안 알림 자리 하나 @wide", async ({ page }) => {
    await open(page);
    await pickCity(page, "씨엠립");
    await expect(tid(page, "sea-announce")).toContainText("확인되지 않습니다");
    const live = await tid(page, "sea-card").evaluate((el) => [...el.querySelectorAll('[aria-live]:not([aria-live="off"]), [role="status"], [role="alert"]')].map((x) => x.getAttribute("data-testid")));
    expect(live).toEqual(["sea-announce"]);
  });

  test("넷째 칸 — 방콕: 이름 · 값(만원 + 출발일) 한 묶음, 값이 없으면 '—' + 안내 (지어내지 않음) @wide", async ({ page }) => {
    await open(page);
    await chip(page, "방콕").click();
    const cell = tid(page, "sea-fact-fare");
    await expect(cell).toBeVisible();
    await expect(facts(page)).toContainText("12월 항공권");
    const text = await spoken(cell);
    if (/\d/.test((await cell.textContent()) ?? "") && !text.includes("값 없음")) expect(text).toMatch(/^12월 항공권 \d+(\.\d)?만원, 12월 \d{1,2}일 출발$/);
    else await expect(note(page)).toContainText("항공권 가격이 확인되지 않습니다.");
  });

  test("기본 장(여행 타이밍) 숫자 칸에는 넷째 칸이 없음 @wide", async ({ page }) => {
    await open(page);
    await expect(tid(page, "hero-facts")).toHaveCount(1);
    await expect(tid(page, "hero-facts")).not.toContainText("12월 항공권");
    await expect(tid(page, "hero-fact-fare")).toHaveCount(0);
  });

  for (const [w, h] of [[1440, 900], [390, 844]] as const) {
    test(`${w}px — 검색 · 고르기 · 안내 전후 hero 높이 같음 · 안내 · 항공권 값 줄바꿈 없음`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await open(page);
      const before = await heroH(page);
      const same = async (at: string) => expect(Math.abs((await heroH(page)) - before), `${at}: ${before} → ${await heroH(page)}`).toBeLessThanOrEqual(0.5);
      await tid(page, "sea-search").fill("동남아");
      await same("목록 펼침");
      for (const city of ["치앙마이", "씨엠립", "다낭", "방콕"]) {
        await pickCity(page, city);
        await same(city);
        /** 칸 안 글 한 덩이씩 몇 줄인지 · 넘침 */
        const wrapped = await facts(page).evaluate((el) => {
          const bad: string[] = [];
          el.querySelectorAll('[data-testid="sea-fact-fare"] *, [data-testid="sea-facts-note"]').forEach((x) => {
            if (!(x as HTMLElement).checkVisibility() || x.getBoundingClientRect().width <= 1 || x.children.length) return;
            const range = document.createRange();
            range.selectNodeContents(x);
            const tops = new Set([...range.getClientRects()].map((r) => Math.round(r.top)));
            const over = range.getBoundingClientRect().right - el.getBoundingClientRect().right;
            if (tops.size > 1 || over > 1) bad.push(`${x.textContent} (${tops.size}줄 · 넘침 ${Math.round(over)})`);
          });
          const cells = [...el.querySelectorAll(".facts-st > *")].map((c) => Math.round(c.getBoundingClientRect().top));
          if (cells.length !== 4 || new Set(cells).size !== 1) bad.push(`윗줄 칸 ${cells.join(" · ")}`);
          return bad;
        });
        expect(wrapped, city).toEqual([]);
      }
    });
  }
});

test.describe("A 안내판 장", () => {
  test("라벨 · 제목 · 한 줄 · 단추 두 개의 목적지 @wide", async ({ page }) => {
    await open(page, "board");
    const b = tid(page, "sea-board");
    await expect(b).toContainText("12월 동남아");
    await expect(b.getByRole("heading", { level: 1 })).toContainText("대부분 물가가 절반");
    await expect(b).toContainText("동남아 여섯 도시, 오늘 환율과 물가.");
    await expect(b).toContainText("세계은행 물가 수준");
    await expect(b.getByRole("link", { name: "동남아 물가 비교" })).toHaveAttribute("href", /^\/prices/);
    await expect(b.getByRole("link", { name: "12월 항공권 보기" })).toHaveAttribute("href", /^\/flights/);
  });

  test("낭독기용 표 — 열 머리(휴대폰은 신호 칸 숨김 · 시안) · 여섯 줄 순서", async ({ page }) => {
    await open(page, "board");
    const table = tid(page, "sea-board").getByRole("table");
    await expect(table).toHaveCount(1);
    const narrow = (page.viewportSize()?.width ?? 0) < 700;
    await expect(table.getByRole("columnheader")).toHaveText([/도시|도착/, /1만원이면/, /물가/, ...(narrow ? [] : [/환율/])]);
    expect(await tid(page, "sea-board-row").evaluateAll((els) => els.map((e) => e.getAttribute("data-code")))).toEqual(CODES);
  });

  test("받지 않는 통화(다낭 · 세부) '—' + '값 없음' · 물가는 숫자 또는 값 없음 @wide", async ({ page }) => {
    await open(page, "board");
    for (const code of ["DAD", "CEB"]) {
      const row = page.locator(`[data-testid="sea-board-row"][data-code="${code}"]`);
      const rate = row.locator('[data-testid="sea-rate"]').first();
      await expect(rate).toContainText("—");
      await expect(rate).toContainText("값 없음");
      await expect(rate).not.toContainText(/\d/);
    }
    for (const code of CODES) await expect(page.locator(`[data-testid="sea-board-row"][data-code="${code}"]`)).toContainText(/\d|값 없음/);
  });

  test("공항 코드 글자판 장식은 낭독에서 빠짐 — 도시 이름은 한 번만 @wide", async ({ page }) => {
    await open(page, "board");
    // 도시 칸(줄 머리)만 — 통화 이름에 나라 이름이 들어가는 칸("싱가포르 달러")은 빼고 셈
    const heads = tid(page, "sea-board").getByRole("rowheader");
    await expect(heads).toHaveCount(6);
    for (const [i, city] of ["방콕", "다낭", "발리", "쿠알라룸푸르", "세부", "싱가포르"].entries()) expect(await spoken(heads.nth(i)), city).toBe(city);
  });
});

/** 지금 장 안에서 12px 보다 작은 글자 (aria-hidden 장식 포함 — 눈에 보이면 대상 · 글자판 칸은 큼) */
const smallText = (loc: Locator) =>
  loc.evaluate((el) =>
    [...el.querySelectorAll("*")]
      .filter((x) => [...x.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()) && x.checkVisibility() && x.getBoundingClientRect().width > 1)
      .filter((x) => parseFloat(getComputedStyle(x).fontSize) < 12)
      .map((x) => `${getComputedStyle(x).fontSize} ${x.textContent!.trim().slice(0, 20)}`),
  );

test.describe("누르는 영역 · 글자 크기", () => {
  for (const [w, h] of [[390, 844], [1280, 900]] as const) {
    test(`${w}px — 칩 · 점 · 멈춤 · ‹ › 가 44×44 이상`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await open(page);
      const ids = ["sea-chip", "hero-tab", "hero-play", ...(w >= 900 ? ["hero-prev", "hero-next"] : [])];
      for (const id of ids) {
        const all = tid(page, id);
        expect(await all.count(), id).toBeGreaterThan(0);
        for (let i = 0; i < (await all.count()); i++) {
          const el = all.nth(i);
          await el.scrollIntoViewIfNeeded();
          const missed = await el.evaluate((node) => {
            const r = node.getBoundingClientRect();
            const [cx, cy] = [r.x + r.width / 2, r.y + r.height / 2];
            return [[-21, 0], [21, 0], [0, -21], [0, 21]].filter(([dx, dy]) => {
              const hit = document.elementFromPoint(cx + dx, cy + dy);
              return !hit || !(node === hit || node.contains(hit));
            });
          });
          expect(missed, `${id} ${i}`).toEqual([]);
        }
      }
    });
  }
  for (const id of ["card", "board"] as const) {
    for (const w of [270, 390, 1440]) {
      test(`${id} ${w}px — 12px 미만 글자 없음`, async ({ page }) => {
        await page.setViewportSize({ width: w, height: 900 });
        await open(page, id);
        expect(await smallText(tid(page, `sea-${id}`))).toEqual([]);
      });
    }
  }
});

// 높이 상한 = 작업 전 여행 타이밍 장(home-hero)을 잰 값 (prd 완료 기준) — 장 아래 점 · 환율 띠는 빼고 장 높이로 잼
const LIMITS: [number, number][] = [[1440, 657], [1024, 629], [900, 613], [820, 1110], [390, 1037], [360, 1009], [320, 972]];
const WIDE_FONT = `*{font-family:"Arial Black","Verdana",sans-serif !important;letter-spacing:0.02em !important}`;

test.describe("높이 상한 · 넘침", () => {
  for (const [w, max] of LIMITS) {
    test(`${w}px — 두 장 높이 ${max} 이하`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 900 });
      await open(page);
      for (const id of ["sea-card", "sea-board"]) expect(Math.round((await tid(page, id).boundingBox())!.height), id).toBeLessThanOrEqual(max);
    });
  }
  // 작업 0506: 270 은 작업 전 높이 기준값이 없어 상한을 정하지 않고, 글 · 조작이 장 안에 드는지(좌우 · 아래)를 봄
  for (const wide of [false, true]) {
    test(`270px 두 장 — 글 · 조작이 장 밖으로 나가지 않음${wide ? " (넓은 글꼴)" : ""}`, async ({ page }) => {
      await open(page, "card", true);
      if (wide) await page.addStyleTag({ content: WIDE_FONT });
      for (const id of ["card", "board"] as const) {
        await page.setViewportSize({ width: 1280, height: 900 });
        await page.locator(`[data-testid="hero-tab"][data-slide="${id}"]`).click();
        await page.setViewportSize({ width: 270, height: 900 });
        await expect
          .poll(() =>
            tid(page, `sea-${id}`).evaluate((el) => {
              const box = el.getBoundingClientRect();
              return [...el.querySelectorAll("h1, p, a, button, input, b, td, th, li")]
                .filter((x) => {
                  const r = x.getBoundingClientRect();
                  return r.width > 1 && x.checkVisibility() && !x.closest('[aria-hidden="true"]') && (r.left < box.left - 1 || r.right > box.right + 1 || r.bottom > box.bottom + 1);
                })
                .map((x) => `${x.tagName} ${(x.textContent ?? "").trim().slice(0, 20)}`);
            }),
          )
          .toEqual([]);
      }
    });
  }
  for (const wide of [false, true]) {
    test(`270~1600 두 장 — 가로 넘침 없음${wide ? " (넓은 글꼴)" : ""}`, async ({ page }) => {
      test.setTimeout(90_000);
      await open(page, "card", true);
      if (wide) await page.addStyleTag({ content: WIDE_FONT });
      const bad: string[] = [];
      for (const id of ["card", "board"] as const) {
        await page.setViewportSize({ width: 1280, height: 900 });
        await page.locator(`[data-testid="hero-tab"][data-slide="${id}"]`).click();
        for (const w of [270, 390, 600, 640, 880, 900, 1100, 1200, 1440, 1600]) {
          await page.setViewportSize({ width: w, height: 900 });
          const out = await tid(page, `sea-${id}`).evaluate((el) => {
            const vw = document.documentElement.clientWidth;
            const over = [...el.querySelectorAll("h1, p, a, button, input, b, td, th, li")].filter((x) => {
              const r = x.getBoundingClientRect();
              return r.width > 1 && x.checkVisibility() && !x.closest('[aria-hidden="true"]') && (r.right > vw + 1 || r.left < -1);
            });
            return { page: document.documentElement.scrollWidth - vw, over: over.length };
          });
          if (out.page > 0 || out.over > 0) bad.push(`${id} ${w}: 페이지 ${out.page} · 요소 ${out.over}`);
        }
      }
      expect(bad).toEqual([]);
    });
  }
});
