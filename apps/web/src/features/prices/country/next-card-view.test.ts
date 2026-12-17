// 작업 0594 (A6) — 환전 카드: 사이트가 다루지 않는 통화는 "환율 미제공 통화" · 받지 못한 통화는 지금 문구 그대로
import { TRAVEL_COUNTRIES } from "@hav/shared/travel";
import { describe, expect, it } from "vitest";
import type { CountryView } from "./country-model";
import { nextCards } from "./next-card-view";

const view = (currency: string | null) => ({ name: "나라", currency, exchange: null, flight: { kind: "none", say: "자료 없음" }, budget: { days: 4, text: "448,000원" } }) as unknown as CountryView;
const fx = (currency: string | null) => nextCards(view(currency))[0]!;

describe("환전 카드 — 오늘 환율이 없을 때", () => {
  it.each(["CZE", "HUN", "IND", "KHM", "LAO", "MAC", "MEX", "MNG", "TUR"])("%s — 다루지 않는 통화는 '환율 미제공 통화' · 통화 둘러보기", (code) => {
    const card = fx(TRAVEL_COUNTRIES[code]?.currency ?? null);
    expect(card).toMatchObject({ say: "환율 미제공 통화", href: "/currencies", link: "통화 둘러보기", big: "자료 미제공" });
  });
  it.each(["USD", "JPY", "VND"])("%s — 다루는 통화를 못 받았으면 지금 문구 그대로", (currency) => {
    expect(fx(currency)).toMatchObject({ say: "이 나라 통화의 오늘 환율을 받지 못했습니다", href: `/currencies/${currency}` });
  });
});
