// 여행 물가 화면 본문 (목록 · 나라) · 주소 · 저장값 고정 (작업 0508)
import { CountryPage } from "@/features/prices/country/country-page";
import { PricePage } from "@/features/prices/price-page";
import { setPathname } from "../../mocks/next-navigation";
import { levels, levelsOk, side, signalsOk, viewOf } from "../_fixtures/prices";

export const Prices = () => <PricePage levels={levelsOk} signals={signalsOk} side={side} />;
export const Country = ({ code }: { code: string }) => <CountryPage view={viewOf(code)} levels={levels} signals={signalsOk} />;

export const onPrices = (path: string, picked?: { country: string; city: string; budget: number }) => () => {
  localStorage.clear();
  if (picked) localStorage.setItem("flapfx:picked", JSON.stringify({ v: 1, ...picked }));
  window.scrollTo(0, 0);
  setPathname(path);
  return () => {
    setPathname("/currencies");
    localStorage.clear();
    window.scrollTo(0, 0);
  };
};
