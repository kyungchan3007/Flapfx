// 홈 본문 · 시각 고정(12월 동남아 기간) · 저장값 · 주소 (작업 0508)
import type { Destination } from "@/features/home/common/destinations";
import { Home } from "@/features/home/home";
import { setPathname } from "../../mocks/next-navigation";
import { latestAll, signalList } from "../_fixtures/currencies";
import { airfare, travel } from "../_fixtures/flights";
import { levels } from "../_fixtures/prices";

export type { Destination };

export const HomePage = () => (
  <Home
    latest={{ ok: true, data: latestAll }}
    signals={{ ok: true, data: signalList }}
    airFare={{ ok: true, data: { indicator: "kosis-cpi:air-fare", points: travel[0].points } as never }}
    levels={levels}
    pageCodes={levels.rows.map((r) => r.country)}
    calendar={airfare}
  />
);

const IN_PERIOD = Date.parse("2026-12-10T03:00:00Z");
const AFTER = Date.parse("2027-01-05T03:00:00Z");

const fix = (now: number, hero: "sea" | "default") => () => {
  const real = Date.now;
  Date.now = () => now;
  document.documentElement.setAttribute("data-hero", hero);
  localStorage.clear();
  sessionStorage.clear();
  window.scrollTo(0, 0);
  setPathname("/");
  return () => {
    Date.now = real;
    document.documentElement.removeAttribute("data-hero");
    setPathname("/currencies");
    localStorage.clear();
    sessionStorage.clear();
    window.scrollTo(0, 0);
  };
};
/** 12월 동남아 기간의 홈 — 12-31 이 지나도 같은 첫 면 */
export const onHome = fix(IN_PERIOD, "sea");
/** 기간이 끝난 뒤의 홈 — 기본 hero(탑승권 · 칩) 한 장 */
export const onDefaultHero = fix(AFTER, "default");
