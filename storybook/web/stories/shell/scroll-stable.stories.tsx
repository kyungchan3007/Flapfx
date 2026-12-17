// 스크롤로 구역이 화면에 들어오는 동안 문서 높이 · 구역 위치가 변하지 않음 (270 · 390 · 1280)
//   e2e resp-audit 의 e 에서 옮김 (작업 0510) — 화면 15종 · 움직임을 켠 채로
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ReactNode, useEffect, useState } from "react";
import { expect } from "storybook/test";
import NotFound from "@/app/not-found";
import { AboutPage } from "@/features/about/about-page";
import { signalList } from "../_fixtures/currencies";
import { clearSwitch } from "@/features/currencies/switch/switch-memory";
import { FlightsPage } from "@/features/flights/flights-page";
import { setPathname } from "../../mocks/next-navigation";
import { Calc } from "../calc/calc";
import { CurrencyPage, onPath } from "../currencies/page";
import { airfare, fxMonthly, travel } from "../_fixtures/flights";
import { HomePage, onDefaultHero, onHome } from "../home/page";
import { type Clock, withClock } from "../../../ui/stories/_play/clock";
import { fullMotion } from "../_play/motion";
import { at } from "../_play/viewport";
import { Country, Prices, onPrices } from "../prices/page";

const meta = { title: "운영/공통/스크롤 자리", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj;

/** 가짜 시간을 흘리고 CSS 움직임은 끝 상태로 — paint() 는 시간을 재지 않고 화면 감지 · 그리기만 넘김 */
const elapse = async (clock: Clock, ms: number) => {
  await clock.advance(ms, undefined, 100);
  await clock.paint();
  document.getAnimations().forEach((a) => a.effect?.getComputedTiming().endTime !== Infinity && a.finish());
  await clock.paint();
};
/** 마운트 때 거는 타이머까지 가짜 시계로 잡으려고 play 에서 띄움 */
const MOUNT = "story:scroll-mount";
function OnCue({ children }: { children: () => ReactNode }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const show = () => setOn(true);
    window.addEventListener(MOUNT, show);
    return () => window.removeEventListener(MOUNT, show);
  }, []);
  return on ? <>{children()}</> : null;
}
const onRoute = (path: string) => () => {
  localStorage.clear();
  window.scrollTo(0, 0);
  setPathname(path);
  return () => setPathname("/currencies");
};
/** 기본 hero 에서 방콕 칩을 고른 뒤 */
const pickBangkok = async (clock: Clock) => {
  const chip = [...document.querySelectorAll<HTMLElement>('[data-testid="hero-chip"]')].find((e) => e.textContent!.includes("방콕"))!;
  await expect(chip).toBeVisible();
  chip.click();
  await elapse(clock, 2000);
  await expect(document.querySelector('[data-testid="hero-pass"][data-s="0"]')).toHaveAttribute("data-city", "방콕");
};

type Screen = { render: () => ReactNode; setup: () => () => void; after?: (clock: Clock) => Promise<void> };
const country = (code: string): Screen => ({ render: () => <Country code={code} />, setup: onPrices(`/prices/${code}`) });
const currency = (code: string): Screen => ({ render: () => <CurrencyPage code={code} />, setup: onPath(`/currencies/${code}`) });
const SCREENS = {
  homeSea: { render: () => <HomePage />, setup: onHome },
  homeDefault: { render: () => <HomePage />, setup: onDefaultHero },
  homePicked: { render: () => <HomePage />, setup: onDefaultHero, after: pickBangkok },
  currencies: { render: () => <CurrencyPage code="USD" />, setup: onPath("/currencies") },
  usd: currency("USD"),
  jpy: currency("JPY"),
  prices: { render: () => <Prices />, setup: onPrices("/prices") },
  japan: country("JPN"),
  vietnam: country("VNM"),
  france: country("FRA"),
  macau: country("MAC"),
  flights: { render: () => <FlightsPage travel={travel} fxMonthly={fxMonthly} airfare={airfare} />, setup: onRoute("/flights") },
  calc: { render: () => <Calc />, setup: onRoute("/calc") },
  about: { render: () => <AboutPage signals={{ ok: true, data: signalList }} duty={{ usList: 200, other: 150, source: "관세청" } as never} />, setup: onRoute("/about") },
  missing: { render: () => <NotFound />, setup: onRoute("/no-such-page") },
} satisfies Record<string, Screen>;

const snap = () => ({
  h: document.documentElement.scrollHeight,
  tops: [...document.querySelectorAll("main section")].map((s) => Math.round(s.getBoundingClientRect().top + window.scrollY)),
});
const stable = (after?: Screen["after"]) => () =>
  withClock(async (clock) => {
    window.dispatchEvent(new Event(MOUNT));
    await elapse(clock, 800);
    await document.fonts.ready;
    await after?.(clock);
    await expect(document.querySelector("main")).not.toBeNull();
    window.scrollTo(0, 0);
    await elapse(clock, 300);
    // 처음 그린 뒤 늦게 받는 글꼴 조각까지 반영된 다음에 처음 자리를 잼 (작업 0514)
    await document.fonts.ready;
    await clock.paint();
    const before = snap();
    await expect(before.h).toBeGreaterThan(200);
    for (let y = 0; y < before.h; y += 450) {
      window.scrollTo(0, y);
      await elapse(clock, 140);
    }
    await elapse(clock, 900);
    window.scrollTo(0, 0);
    await elapse(clock, 300);
    const now = snap();
    const moved = before.tops.flatMap((t, i) => (now.tops[i] !== undefined && Math.abs(now.tops[i] - t) > 1 ? [`구역 ${i} 위치 ${t} → ${now.tops[i]}`] : []));
    if (Math.abs(now.h - before.h) > 1) moved.push(`문서 높이 ${before.h} → ${now.h}`);
    await expect(moved).toEqual([]);
  });
const screen = (key: keyof typeof SCREENS, width: 270 | 390 | 1280): Story => {
  const { render, setup, after } = SCREENS[key] as Screen;
  return {
    globals: at(width),
    render: () => <OnCue>{render}</OnCue>,
    beforeEach: () => {
      // 앞 스토리의 통화 전환 기억(10초)이 남으면 첫 숫자가 직전 통화 값에서 시작해 270 에서 두 줄이 됨 (작업 0513)
      clearSwitch();
      const back = [fullMotion(), setup()];
      return () => back.reverse().forEach((f) => f());
    },
    play: stable(after),
  };
};

export const HomeSea270 = screen("homeSea", 270);
export const HomeSea390 = screen("homeSea", 390);
export const HomeSea1280 = screen("homeSea", 1280);
export const HomeDefault270 = screen("homeDefault", 270);
export const HomeDefault390 = screen("homeDefault", 390);
export const HomeDefault1280 = screen("homeDefault", 1280);
export const HomePicked270 = screen("homePicked", 270);
export const HomePicked390 = screen("homePicked", 390);
export const HomePicked1280 = screen("homePicked", 1280);
export const Currencies270 = screen("currencies", 270);
export const Currencies390 = screen("currencies", 390);
export const Currencies1280 = screen("currencies", 1280);
export const Usd270 = screen("usd", 270);
export const Usd390 = screen("usd", 390);
export const Usd1280 = screen("usd", 1280);
export const Jpy270 = screen("jpy", 270);
export const Jpy390 = screen("jpy", 390);
export const Jpy1280 = screen("jpy", 1280);
export const Prices270 = screen("prices", 270);
export const Prices390 = screen("prices", 390);
export const Prices1280 = screen("prices", 1280);
export const Japan270 = screen("japan", 270);
export const Japan390 = screen("japan", 390);
export const Japan1280 = screen("japan", 1280);
export const Vietnam270 = screen("vietnam", 270);
export const Vietnam390 = screen("vietnam", 390);
export const Vietnam1280 = screen("vietnam", 1280);
export const France270 = screen("france", 270);
export const France390 = screen("france", 390);
export const France1280 = screen("france", 1280);
export const Macau270 = screen("macau", 270);
export const Macau390 = screen("macau", 390);
export const Macau1280 = screen("macau", 1280);
export const Flights270 = screen("flights", 270);
export const Flights390 = screen("flights", 390);
export const Flights1280 = screen("flights", 1280);
export const Calc270 = screen("calc", 270);
export const Calc390 = screen("calc", 390);
export const Calc1280 = screen("calc", 1280);
export const About270 = screen("about", 270);
export const About390 = screen("about", 390);
export const About1280 = screen("about", 1280);
export const Missing270 = screen("missing", 270);
export const Missing390 = screen("missing", 390);
export const Missing1280 = screen("missing", 1280);
