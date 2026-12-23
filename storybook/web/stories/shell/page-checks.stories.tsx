// 화면마다 보는 것 — 제목 구조 · 사진 0 · 이름 불일치 · Tab 으로 간 곳이 보임 · 초점 고리 · 바닥 링크
//   e2e a11y · a11y-name-match · no-photos · focus-reveal · focus-ring · footer-same 에서 옮김 (작업 0510)
import type { Meta, StoryObj } from "@storybook/react-vite";
import axe from "axe-core";
import type { ReactNode } from "react";
import { expect, userEvent, waitFor } from "storybook/test";
import NotFound from "@/app/not-found";
import { FixedTicker } from "@/shared/ticker/fixed-ticker";
import type { TickerItem } from "@/shared/ticker/ticker";
import { renderToStaticMarkup } from "react-dom/server";
import { SkipLink } from "@/features/skip-link/skip-link";
import { AboutPage } from "@/features/about/about-page";
import { TabBar } from "@/features/tab-bar/tab-bar";
import { signalList } from "../_fixtures/currencies";
import { FlightsPage } from "@/features/flights/flights-page";
import { setPathname } from "../../mocks/next-navigation";
import { Calc } from "../calc/calc";
import { CurrencyPage, onPath } from "../currencies/page";
import { airfare, fxMonthly, travel } from "../_fixtures/flights";
import { finishAnimations, frames } from "../../../ui/stories/_play/clock";
import { colorIn } from "../_play/color";
import { HomePage, onDefaultHero } from "../home/page";
import { fullMotion } from "../_play/motion";
import { overflowX } from "../_play/page";
import { at } from "../_play/viewport";
import { Country, Prices, onPrices } from "../prices/page";

const meta = { title: "운영/공통/화면 점검", parameters: { layout: "fullscreen" }, globals: at(1280) } satisfies Meta;
export default meta;
type Story = StoryObj;

type Screen = { render: () => ReactNode; setup: () => () => void };
const onRoute = (path: string) => () => {
  localStorage.clear();
  window.scrollTo(0, 0);
  setPathname(path);
  return () => setPathname("/currencies");
};
const SCREENS = {
  home: { render: () => <HomePage />, setup: onDefaultHero },
  about: { render: () => <AboutPage signals={{ ok: true, data: signalList }} duty={{ usList: 200, other: 150, source: "관세청" } as never} />, setup: onRoute("/about") },
  calc: { render: () => <Calc />, setup: onRoute("/calc") },
  currencies: { render: () => <CurrencyPage code="USD" />, setup: onPath("/currencies") },
  usd: { render: () => <CurrencyPage code="USD" />, setup: onPath("/currencies/USD") },
  flights: { render: () => <FlightsPage travel={travel} fxMonthly={fxMonthly} airfare={airfare} />, setup: onRoute("/flights") },
  prices: { render: () => <Prices />, setup: onPrices("/prices") },
  japan: { render: () => <Country code="JPN" />, setup: onPrices("/prices/JPN") },
  missing: { render: () => <NotFound />, setup: onRoute("/no-such-page") },
} satisfies Record<string, Screen>;
const screen = (key: keyof typeof SCREENS, name: string, play: NonNullable<Story["play"]>, extra: Story = {}): Story => ({ name, render: SCREENS[key].render, beforeEach: SCREENS[key].setup, play, ...extra });

const settle = async () => {
  await document.fonts.ready;
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
};
const finishAll = (list: Animation[]) => list.forEach((a) => Number.isFinite(Number(a.effect?.getComputedTiming().endTime)) && a.finish());

// 제목: h1 하나 · h2 있음 · 단계를 건너뛰지 않음 · 제목 칸은 제목 태그
async function headings() {
  const list = [...document.querySelectorAll<HTMLElement>("h1,h2,h3,h4,h5,h6")].filter((h) => h.checkVisibility({ visibilityProperty: true })).map((h) => Number(h.tagName[1]));
  await expect(list.filter((l) => l === 1)).toHaveLength(1);
  await expect(list.filter((l) => l === 2).length).toBeGreaterThan(0);
  await expect(list.filter((l, i) => l - (list[i - 1] ?? 0) > 1)).toEqual([]);
  for (const s of document.querySelectorAll("[aria-labelledby]")) {
    const id = s.getAttribute("aria-labelledby")!;
    const tag = document.getElementById(id)?.tagName ?? "";
    if (s.tagName === "SECTION") await expect([id, /^H[1-6]$/.test(tag)]).toEqual([id, true]);
  }
}

// 사진 요청 0 · 깨진 이미지 0 · 사진 구간 없음 · 가로 넘침 없음
async function noPhotos() {
  await expect(performance.getEntriesByType("resource").filter((e) => e.name.includes("/images/photos/"))).toEqual([]);
  await expect(document.querySelectorAll('[data-testid="photo-header"], img[src*="/images/photos/"], img[srcset*="/images/photos/"]')).toHaveLength(0);
  await expect([...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src)).toEqual([]);
  await expect(overflowX()).toBeLessThanOrEqual(0);
}

// 보이는 글과 접근 이름이 어긋난 곳 0
async function names() {
  const result = await axe.run(document.body, { runOnly: { type: "rule", values: ["label-content-name-mismatch"] } });
  await expect(result.violations.flatMap((v) => v.nodes.map((n) => n.html.slice(0, 160)))).toEqual([]);
}

/** Tab 으로 한 바퀴 — 초점이 간 요소마다 visit */
async function walk(visit: (el: HTMLElement) => void | Promise<void>) {
  (document.activeElement as HTMLElement | null)?.blur();
  const seen = new Set<Element>();
  for (let i = 0; i < 220; i++) {
    await userEvent.tab();
    const el = document.activeElement as HTMLElement | null;
    if (!el || el === document.body) continue;
    if (seen.has(el)) break;
    seen.add(el);
    if (el.closest("[inert]")) continue; // 흉내 낸 Tab 은 inert 를 건너뛰지 않음 — 브라우저는 건너뜀
    await visit(el);
  }
  return seen.size;
}
const opacity = (el: Element) => {
  let o = 1;
  for (let a: Element | null = el; a; a = a.parentElement) o *= Number(getComputedStyle(a).opacity);
  return o;
};
const label = (el: HTMLElement) => `${el.tagName.toLowerCase()}[${el.dataset.testid ?? ""}] "${(el.getAttribute("aria-label") ?? el.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 20)}"`;

// Tab 으로 간 곳은 모두 보임(투명도 1) — 움직임을 켠 채로
async function revealed() {
  finishAll(document.getAnimations()); // 첫 화면 로드 모션은 대상 밖
  const faded: string[] = [];
  const count = await walk(async (el) => {
    await new Promise((r) => requestAnimationFrame(r));
    if (el.matches('input[type="radio"], input[type="checkbox"]') && getComputedStyle(el).opacity === "0") return;
    if (opacity(el) < 0.99) faded.push(`${label(el)} ${opacity(el).toFixed(2)}`);
  });
  await expect(count).toBeGreaterThan(3);
  await expect(faded).toEqual([]);
}

const blue = () => colorIn(document.body, "var(--hav-ring)");
const white = () => colorIn(document.body, "white");
const dark = (rgb: string) => {
  const [r, g, b] = rgb.match(/\d+/g)!.map(Number).map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.15;
};
const surfaceOf = (from: Element | null) => {
  for (let p = from; p; p = p.parentElement) {
    const m = getComputedStyle(p).backgroundColor.match(/rgba?\(([^)]+)\)/);
    if (!m) continue;
    const [r, g, b, a = "1"] = m[1].split(",").map((x) => x.trim());
    if (Number(a) > 0.5) return `rgb(${r}, ${g}, ${b})`;
  }
  return white();
};
type Stop = { label: string; testid: string; tag: string; style: string; width: number; offset: number; color: string; want: string };
// 초점 고리: 2px · 간격 2px 또는 안쪽 -4px · 밝은 면 파랑 · 파란 · 남색 면 흰색
async function rings() {
  const stops: Stop[] = [];
  await walk(async (el) => {
    finishAll(el.getAnimations());
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    if (document.activeElement !== el || !el.matches(":focus-visible") || (el as HTMLButtonElement).disabled) return;
    const cs = getComputedStyle(el);
    const host = el.closest<HTMLElement>("[data-ring-host]");
    // 보이지 않는 입력의 고리는 라벨(data-ring-host)이 그림
    if (host && cs.outlineStyle === "none" && getComputedStyle(host).outlineStyle !== "none" && parseFloat(getComputedStyle(host).outlineWidth) > 0) return;
    const offset = parseFloat(cs.outlineOffset) || 0;
    stops.push({ label: label(el), testid: el.dataset.testid ?? "", tag: el.tagName.toLowerCase(), style: cs.outlineStyle, width: parseFloat(cs.outlineWidth) || 0, offset, color: cs.outlineColor, want: dark(surfaceOf(offset >= 0 ? el.parentElement : el)) ? white() : blue() });
  });
  await expect(stops.length).toBeGreaterThan(3);
  await expect(stops.filter((s) => s.style === "none" || Math.abs(s.width - 2) > 0.1 || (s.offset !== 2 && s.offset !== -4) || s.color !== s.want)).toEqual([]);
  return stops;
}

// 바닥 띠 끝의 링크 — 주소 /about · 같은 모양 · 맨 아래 쪽
async function footer() {
  const link = [...document.querySelectorAll<HTMLAnchorElement>("a")].filter((a) => a.textContent!.trim() === "출처 전체 · 판단 기준").at(-1)!;
  await expect(link).toBeDefined();
  await expect(link.getAttribute("href")).toBe("/about");
  const cs = getComputedStyle(link);
  await expect(link.getBoundingClientRect().top + window.scrollY).toBeGreaterThan(document.documentElement.scrollHeight - 400);
  return [cs.color, cs.textDecorationLine, cs.borderBottomWidth, cs.borderBottomStyle, cs.fontWeight];
}
const base = (checks: (() => Promise<unknown>)[]): NonNullable<Story["play"]> => async () => {
  await settle();
  for (const check of checks) await check();
};

/** 고리 검사에서 꼭 닿아야 하는 것 */
const ringsReach = (...wanted: ((s: Stop) => boolean)[]) => async () => {
  const stops = await rings();
  for (const [i, match] of wanted.entries()) await expect([i, stops.some(match)]).toEqual([i, true]);
};
export const Home: Story = screen("home", "홈 · 제목 · 이름 · 고리(도시 칩) · 사진", base([headings, noPhotos, names, ringsReach((s) => s.testid === "hero-chip")]));
export const About: Story = screen("about", "소개 · 제목 · 고리 · 사진", base([headings, noPhotos, rings]));
export const CalcScreen: Story = screen("calc", "직구 · 제목 · 고리(입력 · 고르기) · 사진", base([headings, noPhotos, ringsReach((s) => s.tag === "input", (s) => s.tag === "select")]));
export const Currencies: Story = screen("currencies", "통화 둘러보기 · 이름", base([names]));
export const Usd: Story = screen("usd", "통화 상세 · 제목 · 고리 · 사진", base([headings, noPhotos, rings]));
export const Flights: Story = screen("flights", "여행 타이밍 · 제목 · 이름 · 달력 고리 · 사진", async () => {
  await settle();
  await headings();
  await noPhotos();
  await names();
  const stops = await rings();
  const chips = stops.filter((s) => s.testid === "airfare-chip");
  const days = stops.filter((s) => s.testid === "airfare-day");
  const nav = stops.filter((s) => s.testid === "airfare-prev" || s.testid === "airfare-next");
  for (const list of [chips, days, nav]) await expect(list.length).toBeGreaterThan(0);
  await expect([...chips, ...nav].filter((s) => s.offset !== 2 || s.color !== blue())).toEqual([]);
  await expect(days.filter((s) => s.offset !== -4 || s.color !== blue())).toEqual([]);
});
export const PricesScreen: Story = screen("prices", "여행 물가 · 제목 · 이름 · 고리 · 사진", base([headings, noPhotos, names, rings]));
export const Japan: Story = screen("japan", "나라 물가 · 가로 넘침 없음", base([async () => expect(overflowX()).toBeLessThanOrEqual(0)]));

const phone = { globals: at(375) };
export const HomeNames: Story = screen("home", "휴대폰 · 홈 이름", base([names]), phone);
export const CurrenciesNames: Story = screen("currencies", "휴대폰 · 통화 이름", base([names]), phone);
export const FlightsNames: Story = screen("flights", "휴대폰 · 타이밍 이름", base([names]), phone);
export const PricesNames: Story = screen("prices", "휴대폰 · 물가 이름", base([names]), phone);
export const JapanPhone: Story = screen("japan", "휴대폰 · 나라 물가 넘침 없음", base([async () => expect(overflowX()).toBeLessThanOrEqual(0)]), { globals: at(390) });

/** 아직 나타나는 중인 글이 옅은 채로 대비 검사에 걸리지 않게 — 화면을 끝까지 훑고 남은 움직임을 끝냄 */
const finishReveal = async () => {
  for (let y = 0; y <= document.documentElement.scrollHeight; y += window.innerHeight / 2) {
    window.scrollTo(0, y);
    await frames(4);
  }
  await finishAnimations();
};
const moving = (key: keyof typeof SCREENS, name: string): Story => ({
  ...screen(key, `${name} — Tab 으로 간 곳은 모두 보임`, base([revealed, finishReveal])),
  beforeEach: () => {
    const back = [fullMotion(), SCREENS[key].setup()];
    return () => back.reverse().forEach((f) => f());
  },
});
export const RevealHome = moving("home", "홈");
export const RevealAbout = moving("about", "소개");
export const RevealCalc = moving("calc", "직구");
export const RevealCurrencies = moving("currencies", "통화 둘러보기");
export const RevealUsd = moving("usd", "통화 상세");
export const RevealFlights = moving("flights", "여행 타이밍");
export const RevealPrices = moving("prices", "여행 물가");

// 바닥 링크 — 화면마다 같은 값
const FOOT = ["underline", "0px", "solid", "400"];
const foot = (key: keyof typeof SCREENS, name: string) => screen(key, `${name} — 바닥 띠 끝 링크`, async () => {
  await settle();
  const [color, ...shape] = await footer();
  await expect(color).toBe(colorIn(document.body, "var(--hav-fg-2)"));
  await expect(shape).toEqual(FOOT);
});
export const FootHome = foot("home", "홈");
export const FootUsd = foot("usd", "통화 상세");
export const FootFlights = foot("flights", "여행 타이밍");
export const FootPrices = foot("prices", "여행 물가");
export const FootCalc = foot("calc", "직구");
export const FootMissing = foot("missing", "없는 주소");

// 본문 바로가기 — 평소엔 숨김 · 첫 Tab 에서 보임 · Enter 로 main 에 초점
const skip = (key: keyof typeof SCREENS, name: string): Story => ({
  ...screen(key, `${name} — 본문 바로가기`, async () => {
    await settle();
    const link = [...document.querySelectorAll("a")].find((a) => a.textContent === "본문 바로가기")!;
    const box = () => link.getBoundingClientRect();
    await expect(box().width <= 1 && box().height <= 1).toBe(true);
    (document.activeElement as HTMLElement | null)?.blur();
    await userEvent.tab();
    await expect(link).toHaveFocus();
    await expect(box().width > 40 && box().height > 20).toBe(true);
    // 테스트 화면의 기준 주소 때문에 실제 이동은 문서를 새로 엶 — Enter 가 낸 누름을 받아 같은 문서의 조각 이동으로 바꿈
    await expect(link.getAttribute("href")).toBe("#main");
    link.addEventListener("click", (e) => {
      e.preventDefault();
      location.hash = link.getAttribute("href")!;
    }, { once: true });
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect([document.activeElement?.tagName, document.activeElement?.id]).toEqual(["MAIN", "main"]));
    await expect(document.querySelectorAll("main")).toHaveLength(1);
  }),
  render: () => (
    <>
      <SkipLink />
      {SCREENS[key].render()}
    </>
  ),
  beforeEach: () => {
    const back = SCREENS[key].setup();
    return () => {
      history.replaceState(null, "", location.pathname + location.search);
      back();
    };
  },
});
export const SkipHome = skip("home", "홈");
export const SkipAbout = skip("about", "소개");
export const SkipCalc = skip("calc", "직구");
export const SkipUsd = skip("usd", "통화 상세");
export const SkipFlights = skip("flights", "여행 타이밍");
export const SkipMissing = skip("missing", "없는 주소");
export const SkipPrices = skip("prices", "여행 물가");

// 바닥 고정 띠 — 맨 위 · 중간 · 맨 아래에서 바닥에 붙고 마지막 내용을 가리지 않음 · 첫 그림부터 여백 · 글꼴 뒤에도 안 움직임
const items: TickerItem[] = [
  { code: "JPY", href: "#jpy", flag: "JP", name: "일본 엔 100", amount: "912원", signal: "cheap", signalText: "낮음" },
  { code: "USD", href: "#usd", flag: "US", name: "미국 달러", amount: "1,385원", signal: "expensive", signalText: "높음" },
];
const covered = (height: number) => async () => {
  await expect(renderToStaticMarkup(<FixedTicker items={items} date="12.03" />)).toMatch(/rt-spacer[\s\S]*data-testid="rate-ticker"/);
  const read = () => {
    const t = document.querySelector('[data-testid="rate-ticker"]')!.getBoundingClientRect();
    return [document.querySelector(".rt-spacer")!.getBoundingClientRect().height, t.height, t.bottom, document.querySelector("main")!.getBoundingClientRect().top + window.scrollY];
  };
  const early = read();
  await expect(early[0]).toBeGreaterThan(30);
  await settle();
  for (const [i, v] of read().entries()) await expect(Math.abs(v - early[i])).toBeLessThanOrEqual(1);
  const end = document.documentElement.scrollHeight - window.innerHeight;
  for (const y of [0, end / 2, end]) {
    window.scrollTo(0, y);
    const t = document.querySelector('[data-testid="rate-ticker"]')!;
    await expect(getComputedStyle(t).position).toBe("fixed");
    await expect(Math.abs(t.getBoundingClientRect().bottom - window.innerHeight)).toBeLessThanOrEqual(1);
    await expect(Math.abs(t.getBoundingClientRect().height - height)).toBeLessThanOrEqual(1);
  }
  window.scrollTo(0, end);
  const last = document.querySelector("footer") ?? document.querySelector("main")!;
  await expect(last.getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight - height + 1);
};
// 작업 0641 — 휴대폰은 바닥 띠 대신 탭 바 · 첫 그림부터 여백 · 맨 아래에서 마지막 내용을 가리지 않음
const coveredByTabs = async () => {
  const one = (s: string) => document.querySelector<HTMLElement>(s)!;
  const read = () => [one('[data-testid="tab-spacer"]').getBoundingClientRect().height, one("main").getBoundingClientRect().top + window.scrollY];
  const early = read();
  await expect(early[0]).toBeGreaterThanOrEqual(86);
  await expect(one('[data-testid="rate-ticker"]')).not.toBeVisible();
  await expect(one(".rt-spacer").getBoundingClientRect().height).toBe(0);
  await settle();
  for (const [i, v] of read().entries()) await expect(Math.abs(v - early[i])).toBeLessThanOrEqual(1);
  window.scrollTo(0, document.documentElement.scrollHeight);
  const last = document.querySelector("footer") ?? one("main");
  await expect(last.getBoundingClientRect().bottom).toBeLessThanOrEqual(one('[data-testid="tab-bar"]').getBoundingClientRect().top);
};
const ticker = (key: keyof typeof SCREENS, name: string, width: 390 | 1280): Story => ({
  ...screen(key, `${name} — ${width === 390 ? "탭 바 여백" : "바닥 띠"} ${width}`, width === 390 ? coveredByTabs : covered(40), { globals: at(width) }),
  render: () => (
    <>
      {SCREENS[key].render()}
      <FixedTicker items={items} date="12.03" />
      <TabBar />
    </>
  ),
});
export const TickerMissing = ticker("missing", "없는 주소", 1280);
export const TickerAbout = ticker("about", "소개", 1280);
export const TickerCalc = ticker("calc", "직구", 1280);
export const TickerCurrencies = ticker("currencies", "통화 둘러보기", 1280);
export const TickerUsd = ticker("usd", "통화 상세", 1280);
export const TickerFlights = ticker("flights", "여행 타이밍", 1280);
export const TickerPrices = ticker("prices", "여행 물가", 1280);
export const TickerJapan = ticker("japan", "나라 물가", 1280);
export const TickerMissingPhone = ticker("missing", "없는 주소", 390);
export const TickerAboutPhone = ticker("about", "소개", 390);
export const TickerCalcPhone = ticker("calc", "직구", 390);
export const TickerCurrenciesPhone = ticker("currencies", "통화 둘러보기", 390);
export const TickerUsdPhone = ticker("usd", "통화 상세", 390);
export const TickerFlightsPhone = ticker("flights", "여행 타이밍", 390);
export const TickerPricesPhone = ticker("prices", "여행 물가", 390);
export const TickerJapanPhone = ticker("japan", "나라 물가", 390);
