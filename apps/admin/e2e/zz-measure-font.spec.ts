// 작업 0411 — 측정용 임시 spec (끝나면 지움 · 검사가 아님 · 항상 통과) — 리눅스(CI)에서 상단 띠 글자 폭 · 실제 그리는 글꼴 · 후보 글꼴 존재 여부를 로그로 남김
//   로그 한 줄 = "MEASURE <JSON>" (gh run view --log 에서 MEASURE 로 찾음)
import { type Page, test } from "@playwright/test";
import { companySession, ownerSession } from "./helpers";

const out = (o: unknown) => console.log(`MEASURE ${JSON.stringify(o)}`);

async function fontsOf(page: Page, selector: string) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("DOM.enable");
  await cdp.send("CSS.enable");
  const { root } = await cdp.send("DOM.getDocument", { depth: -1 });
  const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector });
  if (!nodeId) return null;
  const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId });
  return fonts.map((f) => `${f.familyName}/${f.postScriptName}×${f.glyphCount}${f.isCustomFont ? "(custom)" : ""}`);
}

for (const who of ["회사", "owner"] as const) {
  for (const mode of ["막음", "받음"] as const) {
    test(`측정 · ${who} · 글꼴 ${mode}`, async ({ page }) => {
      test.skip((page.viewportSize()?.width ?? 0) >= 640, "휴대폰만");
      await page.setViewportSize({ width: 390, height: 800 });
      if (who === "owner") await ownerSession(page);
      else await companySession(page);
      if (mode === "막음") await page.route("**/*.woff2", (r) => r.abort());
      await page.goto("/how");
      if (mode === "받음") await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(1500);
      const widths = await page.evaluate(() => {
        const hd = document.querySelector("header.adm-mtop");
        const tw = (el: Element) => {
          const r = document.createRange();
          r.selectNodeContents(el);
          return Math.round(r.getBoundingClientRect().width * 100) / 100;
        };
        const res: Record<string, unknown> = {};
        const brand = hd?.querySelector(".adm-brand");
        const b = brand?.querySelector("b");
        const sp = brand?.querySelector("span");
        if (b) res["로고 flapfx(b)"] = [tw(b), getComputedStyle(b).fontSize, getComputedStyle(b).fontWeight, getComputedStyle(b).letterSpacing, Math.round(b.getBoundingClientRect().height)];
        if (sp) res["어드민(span)"] = [tw(sp), getComputedStyle(sp).fontSize, getComputedStyle(sp).fontWeight];
        for (const a of hd?.querySelectorAll("nav a") ?? []) if (a.getClientRects().length > 0) res[`메뉴:${a.textContent?.trim()}`] = [tw(a), getComputedStyle(a).fontSize, getComputedStyle(a).fontWeight];
        res["글꼴 목록(computed)"] = hd ? getComputedStyle(hd.querySelector("nav a") as Element).fontFamily : null;
        return res;
      });
      const platform = {
        b: await fontsOf(page, "header.adm-mtop .adm-brand b"),
        span: await fontsOf(page, "header.adm-mtop .adm-brand span"),
        geo: await fontsOf(page, 'header.adm-mtop nav a[href*="geo"]'),
        how: await fontsOf(page, 'header.adm-mtop nav a[href*="how"]'),
      };
      out({ kind: "widths", who, mode, widths, platform });
    });
  }
}

test("측정 · 후보 글꼴 존재 여부 · 100% 폭", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) >= 640, "휴대폰만");
  const names = [
    "Arial", "Arial Bold", "Arial-BoldMT", "ArialMT", "Arial Regular",
    "Liberation Sans", "Liberation Sans Regular", "Liberation Sans Bold", "LiberationSans", "LiberationSans-Regular", "LiberationSans-Bold",
    "Helvetica", "DejaVu Sans", "DejaVu Sans Book", "DejaVu Sans Bold", "DejaVuSans", "DejaVuSans-Bold",
    "Noto Sans", "Noto Sans Regular", "NotoSans-Regular", "Noto Sans Bold", "NotoSans-Bold",
    "Noto Sans CJK KR", "Noto Sans CJK KR Regular", "NotoSansCJKkr-Regular", "Noto Sans CJK KR Medium", "NotoSansCJKkr-Medium", "Noto Sans CJK KR Bold", "NotoSansCJKkr-Bold",
    "Noto Sans CJK JP Regular", "NotoSansCJKjp-Regular", "Noto Sans CJK SC Regular", "NotoSansCJKsc-Regular",
    "Noto Sans KR", "Noto Sans KR Regular", "NotoSansKR-Regular", "Noto Sans KR Medium", "NotoSansKR-Medium", "Noto Sans KR Bold", "NotoSansKR-Bold",
    "WenQuanYi Zen Hei", "WenQuanYi Zen Hei Regular", "WenQuanYi Micro Hei", "WenQuanYi Micro Hei Regular",
    "Nanum Gothic", "Nanum Gothic Regular", "NanumGothic", "NanumGothic-Regular", "NanumGothic Bold", "NanumGothic-Bold",
    "Malgun Gothic", "Unifont", "IPAGothic", "IPAexGothic", "Droid Sans Fallback", "DroidSansFallbackFull", "Apple SD Gothic Neo Regular", "AppleSDGothicNeo-Regular",
  ];
  const css = names.map((n, i) => `@font-face{font-family:c${i};src:local("${n}");size-adjust:200%}`).join("");
  await page.setContent(`<style>${css}span{white-space:nowrap}</style><span id=ref style="font-size:13px;font-family:sans-serif">작업실</span>` + names.map((_, i) => `<div><span id=c${i} style="font-size:13px;font-family:c${i},serif">작업실</span></div>`).join(""));
  await page.evaluate(() => document.fonts.ready);
  const exist = await page.evaluate((n) => {
    const base = document.createElement("span");
    base.style.cssText = "font-size:13px;font-family:serif;white-space:nowrap";
    base.textContent = "작업실";
    document.body.append(base);
    const baseW = base.getBoundingClientRect().width;
    return n.map((name, i) => {
      const w = document.getElementById(`c${i}`)?.getBoundingClientRect().width ?? 0;
      return { name, found: w > baseW * 1.4 };
    });
  }, names);
  // 시스템 글꼴 하나하나의 100% 폭(찾은 것만): 로고 · 어드민 · 메뉴 글자
  const samples = [
    ["flapfx", 20, 700, "-0.8px"],
    ["어드민", 12, 400, "normal"],
    ["GEO", 13, 500, "normal"],
    ["작업실", 13, 500, "normal"],
    ["만드는 방식", 13, 500, "normal"],
    ["알리기", 13, 500, "normal"],
    ["유입", 13, 500, "normal"],
    ["인스타", 13, 500, "normal"],
  ] as const;
  const found = exist.filter((e) => e.found).map((e) => e.name);
  const widths: Record<string, Record<string, number>> = {};
  for (const name of [...found, "sans-serif", "system-ui", "serif"]) {
    widths[name] = await page.evaluate(
      ([fam, ss]) => {
        const r: Record<string, number> = {};
        for (const [t, fs, fw, ls] of ss as [string, number, number, string][]) {
          const s = document.createElement("span");
          s.style.cssText = `white-space:nowrap;font-size:${fs}px;font-weight:${fw};letter-spacing:${ls};font-family:"${fam}"`;
          if (fam === "sans-serif" || fam === "system-ui" || fam === "serif") s.style.fontFamily = fam as string;
          s.textContent = t;
          document.body.append(s);
          r[`${t}`] = Math.round(s.getBoundingClientRect().width * 100) / 100;
          s.remove();
        }
        return r;
      },
      [name, samples as unknown as [string, number, number, string][]] as const,
    );
  }
  out({ kind: "candidates", exist, widths });
});

// 프레임별 타임라인 — 글꼴(woff2)을 1.5초 늦게 줄 때 로고 · 메뉴 폭이 언제 어떻게 바뀌는지 (회사 · 390)
test("측정 · 프레임 타임라인(글꼴 1.5초 지연)", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) >= 640, "휴대폰만");
  await page.setViewportSize({ width: 390, height: 800 });
  await companySession(page);
  await page.route("**/*.woff2", async (route) => {
    await new Promise((r) => setTimeout(r, 1500));
    await route.continue();
  });
  await page.addInitScript(() => {
    const w = window as unknown as { __fr: Record<string, unknown>[] };
    w.__fr = [];
    const t0 = performance.now();
    const wd = (e: Element | null | undefined) => (e ? Math.round(e.getBoundingClientRect().width * 100) / 100 : null);
    const tick = () => {
      const hd = document.querySelector("header.adm-mtop");
      if (hd) {
        const nav = hd.querySelector("nav");
        const ls = [...(nav?.querySelectorAll("a") ?? [])].filter((a) => a.getClientRects().length > 0);
        w.__fr.push({
          t: Math.round(performance.now() - t0),
          b: wd(hd.querySelector(".adm-brand b")),
          sp: wd(hd.querySelector(".adm-brand span")),
          nav: wd(nav),
          links: ls.map((a) => wd(a)).join("/"),
          x0: Math.round((ls[0]?.getBoundingClientRect().x ?? -1) * 100) / 100,
          faces: [...document.fonts].filter((f) => /Adm/.test(f.family)).map((f) => `${f.family.replace("Adm Plex Fallback", "").trim() || "라틴"}${f.weight}:${f.status[0]}`).join(","),
        });
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await page.goto("/how", { waitUntil: "commit" });
  await page.waitForSelector("header.adm-mtop .adm-brand b", { state: "attached" });
  // 초기 시점(글꼴 받기 전)의 실제 그리는 글꼴
  await page.waitForTimeout(300);
  const early = {
    b: await fontsOf(page, "header.adm-mtop .adm-brand b"),
    span: await fontsOf(page, "header.adm-mtop .adm-brand span"),
    geo: await fontsOf(page, 'header.adm-mtop nav a[href*="geo"]'),
    how: await fontsOf(page, 'header.adm-mtop nav a[href*="how"]'),
  };
  await page.waitForTimeout(2600);
  const fr = await page.evaluate(() => (window as unknown as { __fr: Record<string, unknown>[] }).__fr);
  const states: Record<string, unknown>[] = [];
  for (const f of fr) {
    const k = JSON.stringify({ ...f, t: 0 });
    if (JSON.stringify({ ...states.at(-1), t: 0 }) !== k) states.push(f);
  }
  out({ kind: "timeline", early, states: states.slice(0, 12) });
});
