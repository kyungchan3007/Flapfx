// 푸터 "업데이트 내역" 링크 — 푸터 있는 운영 페이지 10곳 (작업 0575 · 이슈 #812)
//   builder 가 맞출 것: 각 페이지 PageFooter 안 출처 줄 뒤에 공통 부품 UpdatesLink(apps/web/src/shared/footer/updates-link.tsx) · 이름 '업데이트 내역' · href /updates
//   기능 테스트: 이름 · 주소 · 출처 줄 뒤 · 가운뎃점으로 잇지 않음 · 떨어져 읽힘 · 누름 영역 · 270 에서 넘침 · 맨 위로 버튼과 안 겹침
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";
import CrashScreen from "@/app/error";
import NotFound from "@/app/not-found";
import { AboutPage } from "@/features/about/about-page";
import { BackToTop } from "@/features/back-to-top/back-to-top";
import { BudgetPage } from "@/features/budget/budget-page";
import { CALENDAR, LEVELS } from "@/features/budget/budget.fixture";
import { FlightsPage } from "@/features/flights/flights-page";
import { UPDATES_HREF, UPDATES_LABEL } from "@/features/updates/updates-view";
import { setPathname } from "../../mocks/next-navigation";
import { Calc } from "../calc/calc";
import { CurrencyPage, onPath } from "../currencies/page";
import { signalList } from "../_fixtures/currencies";
import { airfare, fxMonthly, travel } from "../_fixtures/flights";
import { HomePage, onHome } from "../home/page";
import { Country, Prices, onPrices } from "../prices/page";
import { frames } from "../../../ui/stories/_play/clock";
import { overflowX, rect } from "../_play/page";
import { at } from "../_play/viewport";

const meta = { title: "운영/footer/업데이트 내역 링크", parameters: { layout: "fullscreen" }, globals: at(1280) } satisfies Meta;
export default meta;

type Story = StoryObj;
type Play = NonNullable<Story["play"]>;

const SEPARATORS = /[·ㆍ•|/,]$/;
const SEPARATORS_START = /^[·ㆍ•|/,]/;
const footer = () => document.querySelector("footer")!;
const link = () => [...footer().querySelectorAll<HTMLAnchorElement>("a")].find((a) => a.textContent?.trim() === UPDATES_LABEL)!;

/** 이름 · 주소 · 출처 줄 뒤 · 가운뎃점 없음 · 떨어져 읽힘 */
const named: Play = async () => {
  await frames();
  const a = link();
  await expect(a, "푸터에 '업데이트 내역' 링크").toBeTruthy();
  await expect(a.getAttribute("href")).toBe(UPDATES_HREF);
  await expect([...footer().querySelectorAll("a")].filter((x) => x.textContent?.trim() === UPDATES_LABEL)).toHaveLength(1);
  // 푸터에서 가장 뒤의 링크 = 출처 줄 뒤 같은 자리
  const anchors = [...footer().querySelectorAll("a")];
  await expect(anchors.at(-1)).toBe(a);
  // 앞 · 뒤 글이 구분 기호로 이어지지 않음 (가운뎃점으로 잇지 않음)
  const before = document.createRange();
  before.setStart(footer(), 0);
  before.setEndBefore(a);
  await expect(before.toString().trim()).not.toMatch(SEPARATORS);
  const after = document.createRange();
  after.setStartAfter(a);
  after.setEnd(footer(), footer().childNodes.length);
  await expect(after.toString().trim()).not.toMatch(SEPARATORS_START);
  // 바로 앞 링크와 다음 줄이거나 8px 이상 떨어져 따로 읽힘
  const prev = anchors.at(-2);
  if (prev) {
    const [p, r] = [rect(prev), rect(a)];
    const sameRow = r.top < p.bottom - 2;
    await expect(sameRow ? r.left - p.right : 99, "앞 링크와 간격").toBeGreaterThanOrEqual(8);
  }
  // 누름 영역
  await expect(rect(a).height).toBeGreaterThanOrEqual(44 - 0.5);
  await expect(rect(a).width).toBeGreaterThanOrEqual(44);
  // 키보드로 닿음
  const prevAnchor = anchors.at(-2);
  if (prevAnchor) {
    prevAnchor.focus();
    await userEvent.tab();
  } else {
    a.focus();
  }
  await expect(a).toHaveFocus();
};

/** 270 폭 · 끝까지 내렸을 때 맨 위로 버튼과 안 겹침 · 가로 넘침 없음 */
const noClash: Play = async () => {
  await frames();
  const a = link();
  await expect(a).toBeTruthy();
  await expect(overflowX()).toBeLessThanOrEqual(0);
  document.scrollingElement!.scrollTop = document.scrollingElement!.scrollHeight;
  await frames();
  await expect(rect(a).right).toBeLessThanOrEqual(window.innerWidth + 0.5);
  // 맨 위로 버튼은 화면을 내렸을 때만 나타남 — 한 화면에 다 들어가는 짧은 페이지(오류 · 없는 페이지)는 버튼이 없어 겹칠 일 없음
  const scrollable = document.documentElement.scrollHeight - window.innerHeight > window.innerHeight * 0.5 + 10;
  const button = document.querySelector<HTMLElement>('[data-testid="back-to-top"]')!;
  if (!scrollable) return;
  for (let i = 0; i < 20 && button.dataset.visible !== "true"; i++) await new Promise((r) => setTimeout(r, 150));
  await expect(button.dataset.visible).toBe("true");
  const [l, b] = [rect(a), rect(button)];
  const apart = l.right <= b.left || l.left >= b.right || l.bottom <= b.top || l.top >= b.bottom;
  await expect(apart, `링크(${Math.round(l.left)}~${Math.round(l.right)} · ${Math.round(l.top)}~${Math.round(l.bottom)})와 맨 위로 버튼(${Math.round(b.left)}~${Math.round(b.right)} · ${Math.round(b.top)}~${Math.round(b.bottom)}) 겹침`).toBe(true);
};

type Page = { key: string; name: string; render: () => React.ReactElement; before?: () => (() => void) | void };
const PAGES: Page[] = [
  { key: "Home", name: "홈", render: () => <HomePage />, before: onHome },
  { key: "Flights", name: "항공권", render: () => <FlightsPage travel={travel} fxMonthly={fxMonthly} airfare={airfare} />, before: () => { setPathname("/flights"); return () => setPathname("/currencies"); } },
  { key: "Prices", name: "여행 물가", render: () => <Prices />, before: onPrices("/prices") },
  { key: "Country", name: "나라 물가", render: () => <Country code="VNM" />, before: onPrices("/prices/VNM") },
  { key: "Currencies", name: "통화", render: () => <CurrencyPage code="USD" />, before: onPath("/currencies/USD") },
  { key: "Budget", name: "예산", render: () => <BudgetPage calendar={CALENDAR} levels={LEVELS} /> },
  { key: "Calc", name: "직구 계산", render: () => <Calc />, before: () => { setPathname("/calc"); return () => setPathname("/currencies"); } },
  { key: "About", name: "소개", render: () => <AboutPage signals={{ ok: true, data: signalList }} duty={{ usList: 200, other: 150, source: "관세청" } as never} /> },
  { key: "Crash", name: "오류", render: () => <CrashScreen error={new Error("흉내 낸 화면 오류")} /> },
  { key: "NotFound", name: "없는 페이지", render: () => <NotFound /> },
];

const mk = (p: Page, play: Play, phone: boolean): Story => ({
  ...(phone ? { globals: at(270) } : {}),
  beforeEach: () => {
    localStorage.clear();
    window.scrollTo(0, 0);
    return p.before?.() ?? undefined;
  },
  render: () => (
    <>
      {p.render()}
      <BackToTop />
    </>
  ),
  play,
});
const page = (key: string) => PAGES.find((p) => p.key === key)!;

export const HomeLink: Story = { name: "홈 · 푸터 업데이트 내역 링크 · 가운뎃점 없음 · 44px", ...mk(page("Home"), named, false) };
export const HomeLink270: Story = { name: "홈 · 270 · 맨 위로 버튼과 안 겹침 · 넘침 없음", ...mk(page("Home"), noClash, true) };
export const FlightsLink: Story = { name: "항공권 · 푸터 업데이트 내역 링크 · 가운뎃점 없음 · 44px", ...mk(page("Flights"), named, false) };
export const FlightsLink270: Story = { name: "항공권 · 270 · 맨 위로 버튼과 안 겹침 · 넘침 없음", ...mk(page("Flights"), noClash, true) };
export const PricesLink: Story = { name: "여행 물가 · 푸터 업데이트 내역 링크 · 가운뎃점 없음 · 44px", ...mk(page("Prices"), named, false) };
export const PricesLink270: Story = { name: "여행 물가 · 270 · 맨 위로 버튼과 안 겹침 · 넘침 없음", ...mk(page("Prices"), noClash, true) };
export const CountryLink: Story = { name: "나라 물가 · 푸터 업데이트 내역 링크 · 가운뎃점 없음 · 44px", ...mk(page("Country"), named, false) };
export const CountryLink270: Story = { name: "나라 물가 · 270 · 맨 위로 버튼과 안 겹침 · 넘침 없음", ...mk(page("Country"), noClash, true) };
export const CurrenciesLink: Story = { name: "통화 · 푸터 업데이트 내역 링크 · 가운뎃점 없음 · 44px", ...mk(page("Currencies"), named, false) };
export const CurrenciesLink270: Story = { name: "통화 · 270 · 맨 위로 버튼과 안 겹침 · 넘침 없음", ...mk(page("Currencies"), noClash, true) };
export const BudgetLink: Story = { name: "예산 · 푸터 업데이트 내역 링크 · 가운뎃점 없음 · 44px", ...mk(page("Budget"), named, false) };
export const BudgetLink270: Story = { name: "예산 · 270 · 맨 위로 버튼과 안 겹침 · 넘침 없음", ...mk(page("Budget"), noClash, true) };
export const CalcLink: Story = { name: "직구 계산 · 푸터 업데이트 내역 링크 · 가운뎃점 없음 · 44px", ...mk(page("Calc"), named, false) };
export const CalcLink270: Story = { name: "직구 계산 · 270 · 맨 위로 버튼과 안 겹침 · 넘침 없음", ...mk(page("Calc"), noClash, true) };
export const AboutLink: Story = { name: "소개 · 푸터 업데이트 내역 링크 · 가운뎃점 없음 · 44px", ...mk(page("About"), named, false) };
export const AboutLink270: Story = { name: "소개 · 270 · 맨 위로 버튼과 안 겹침 · 넘침 없음", ...mk(page("About"), noClash, true) };
export const CrashLink: Story = { name: "오류 · 푸터 업데이트 내역 링크 · 가운뎃점 없음 · 44px", ...mk(page("Crash"), named, false) };
export const CrashLink270: Story = { name: "오류 · 270 · 맨 위로 버튼과 안 겹침 · 넘침 없음", ...mk(page("Crash"), noClash, true) };
export const NotFoundLink: Story = { name: "없는 페이지 · 푸터 업데이트 내역 링크 · 가운뎃점 없음 · 44px", ...mk(page("NotFound"), named, false) };
export const NotFoundLink270: Story = { name: "없는 페이지 · 270 · 맨 위로 버튼과 안 겹침 · 넘침 없음", ...mk(page("NotFound"), noClash, true) };

// 소개 푸터: 옛 문구 없이 링크만 · 오류 · 없는 페이지: 옛 문구 없이 출처 전체 링크 + 업데이트 내역 링크
export const AboutOnlyLink: Story = {
  name: "소개 · 푸터는 업데이트 내역 링크만 (옛 문구 없음)",
  render: page("About").render,
  play: async () => {
    await frames();
    await expect(footer().textContent?.trim()).toBe(UPDATES_LABEL);
    await expect(document.body.textContent).not.toContain("숫자의 출처는 화면 아래에");
  },
};
// 작업 0576: 오류 · 없는 페이지 푸터의 목적 없는 문구 "숫자의 출처는 화면 아래에" 삭제 · 출처 전체 링크와 업데이트 내역 링크는 남김
const withoutOldText = (render: () => React.ReactElement): Story => ({
  render,
  play: async () => {
    await frames();
    await expect(footer().textContent).not.toContain("숫자의 출처는 화면 아래에");
    await expect(footer().textContent).toContain("출처 전체 · 판단 기준");
    await expect(link().getAttribute("href")).toBe(UPDATES_HREF);
  },
});
export const CrashKeepsText: Story = { name: "오류 · 옛 문구 없음 · 출처 전체 · 업데이트 내역 링크 있음", ...withoutOldText(page("Crash").render) };
export const NotFoundKeepsText: Story = { name: "없는 페이지 · 옛 문구 없음 · 출처 전체 · 업데이트 내역 링크 있음", ...withoutOldText(page("NotFound").render) };
