// 예산으로 여행지 찾기 (작업 0537 · #738) — 폭별 넘침 · 한 줄 · 입력과 칩 · 높이 그대로 · 키보드 · 접근성
//   작업 0560: 칩은 금액별 고정 페이지 링크(주소 이동은 e2e budget-pages) · 첫 문장은 입력을 따라 바뀜
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { budgetFaq } from "@/features/budget/budget-faq";
import { DEFAULT_DAILY, rankBudget } from "@/features/budget/budget-rank";
import { CALENDAR, LEVELS } from "@/features/budget/budget.fixture";
import { BudgetPage } from "@/features/budget/budget-page";
import { colorIn } from "../_play/color";
import { faqSection, faqWorks } from "../_play/faq";
import { closeMore, doubledIds, openMore } from "../_play/more";
import { byId, lines, overflowX, rect } from "../_play/page";
import { at, custom } from "../_play/viewport";

const meta = {
  title: "운영/budget/예산 순위",
  parameters: { layout: "fullscreen" },
  globals: at(1280),
  render: () => (
    <div>
      <BudgetPage calendar={CALENDAR} levels={LEVELS} />
      <p data-testid="below">아래 줄</p>
    </div>
  ),
} satisfies Meta;
export default meta;
type Story = StoryObj;
type Play = NonNullable<Story["play"]>;

const page = () => byId(document.body, "budget-page");
const all = (id: string, root: Element = page()) => [...root.querySelectorAll<HTMLElement>(`[data-testid="${id}"]`)];
const row = (city: string) => page().querySelector<HTMLElement>(`[data-testid="budget-row"][data-city="${city}"]`)!;
const title = () => page().querySelector("h1")!;
const summary = () => byId(document.body, "budget-summary");
const field = (name: RegExp) => [...page().querySelectorAll("input")].find((i) => name.test(i.labels?.[0]?.textContent ?? i.getAttribute("aria-label") ?? ""))!;
const budgetField = () => field(/예산/);
const dailyField = () => field(/하루 쓰는 돈/);
const chips = () => [...page().querySelectorAll<HTMLAnchorElement>('[role="group"][aria-label="예산 고르기"] a')];
const chip = (text: string) => chips().find((b) => b.textContent?.trim() === text)!;
/** 칸의 금액과 같아 켜져 보이는 칩 */
const lit = () => chips().filter((b) => b.hasAttribute("data-on")).map((b) => b.textContent?.trim());
/** 지금 페이지 칩 (금액별 고정 페이지에서만) */
const current = () => chips().filter((b) => b.getAttribute("aria-current") === "page").map((b) => b.textContent?.trim());
/** h1 아래 첫 문장 */
const answer = () => page().querySelector<HTMLElement>(".bud-lede")!;
const sentence = (amount: string, within: number) => `12월 9일 기준 ${amount}원으로 갈 수 있는 곳 ${within}곳`;
/** 맨 아래 질문 구역의 높이 — 첫 답은 금액에 따라 줄 수가 달라짐 (작업 0620) · 구역 위의 자리 · 높이는 그대로여야 함 */
const faqHeight = () => (faqSection("budget-faq") ? rect(faqSection("budget-faq")!).height : 0);
const size = () => ({
  height: Math.round(rect(page()).height - faqHeight()),
  faqTop: Math.round(rect(faqSection("budget-faq")!).top + window.scrollY),
  below: Math.round(rect(byId(document.body, "below")).top + window.scrollY - faqHeight()),
  rows: all("budget-row").length,
  // 위 선(1px)은 목록의 첫 칸인지에 따라 옮겨 다녀 뺌 — 전체 높이는 height 가 봄
  each: all("budget-row").map((r) => r.clientHeight).sort(),
});
const spill = (box: Element) => {
  const b = rect(box);
  return [...box.querySelectorAll<HTMLElement>("*")]
    .filter((e) => e.checkVisibility() && rect(e).width > 1 && !e.closest(".sr-only"))
    .filter((e) => rect(e).left < b.left - 1 || rect(e).right > b.right + 1)
    .map((e) => `${e.tagName.toLowerCase()}.${e.getAttribute("class") ?? ""} ${(e.textContent ?? "").trim().slice(0, 20)}`);
};
/** 글자가 그 글만 담은 가장 안쪽 요소 */
const leaf = (text: string) =>
  [...page().querySelectorAll<HTMLElement>("*")].find((e) => !e.closest(".sr-only") && e.textContent?.trim() === text && ![...e.children].some((c) => c.textContent?.trim() === text))!;
const type = async (input: HTMLInputElement, text: string) => {
  await userEvent.clear(input);
  if (text) await userEvent.type(input, text);
};

/** 360 미만은 짧은 기준일 문구 (trace 6번) */
const narrow = () => window.innerWidth < 360;
/** 화면에 보이는 문구만 */
const visibleText = (text: string) => leaf(text)?.checkVisibility() ?? false;
/** 폭에 맞춰 줄어들 수 있는 글은 12px 아래로 내려가지 않음 */
const readable = async (...elements: Element[]) => {
  for (const e of elements) await expect(parseFloat(getComputedStyle(e).fontSize), (e.textContent ?? "").slice(0, 24)).toBeGreaterThanOrEqual(12);
};

const fits: Play = async () => {
  await expect(all("budget-row")).toHaveLength(7);
  await expect(overflowX()).toBeLessThanOrEqual(0);
  await expect(spill(page())).toEqual([]);
  for (const r of all("budget-row")) await expect(spill(r), r.dataset.city).toEqual([]);
};
/** 요약 카드만 두 줄 · 나머지 글은 한 줄 */
const oneLine: Play = async (context) => {
  await fits(context);
  await expect(lines(title()), "제목").toBe(1);
  const texts = ["예산으로 여행지 찾기", sentence("100만", 4), "예산 (1명)", "하루 쓰는 돈 (한국 기준)", "예산을 넘는 곳 3곳", narrow() ? "항공권 12.9 기준 · 체류비 어림" : "항공권 12월 9일 기준 · 체류비는 어림값", "쿠알라룸푸르", "하노이", "66만 4천원", "잔여 33만 6천원", "187만 6천원", "부족 87만 6천원", "부족 135만 3천원"];
  const phone = window.innerWidth < 640;
  // 휴대폰은 여섯째 곳부터와 나눔 줄을 접음 (작업 0642) — 접은 글이 무엇인지 못 박고 나머지만 한 줄 확인
  const folded = phone ? ["예산을 넘는 곳 3곳", ...texts.filter((t) => leaf(t)?.closest('[data-testid="budget-row"][data-phone-fold]'))] : [];
  if (phone) await expect(all("budget-row").filter((r) => r.checkVisibility())).toHaveLength(5);
  for (const text of texts) {
    if (folded.includes(text)) {
      await expect(leaf(text), text).not.toBeVisible();
      continue;
    }
    await expect(leaf(text), text).toBeTruthy();
    await expect(lines(leaf(text)), text).toBe(1);
  }
  await expect(lines(byId(page(), "budget-skipped")), "뺀 도시 줄").toBe(1);
  await expect(visibleText(narrow() ? "항공권 12.9 기준 · 체류비 어림" : "항공권 12월 9일 기준 · 체류비는 어림값")).toBe(true);
  await expect(visibleText(narrow() ? "항공권 12월 9일 기준 · 체류비는 어림값" : "항공권 12.9 기준 · 체류비 어림"), "둘 중 하나만 보임").toBe(false);
  await readable(title(), answer(), byId(page(), "budget-skipped"), leaf(narrow() ? "항공권 12.9 기준 · 체류비 어림" : "항공권 12월 9일 기준 · 체류비는 어림값"), leaf("7곳 중 예산 안"), leaf("1위 하노이 66만 4천원"));
};
export const W270: Story = { name: "270 — 넘침 없음 · 한 줄", globals: at(270), play: oneLine };
export const W360: Story = { name: "360 — 넘침 없음 · 한 줄", ...custom(360), play: oneLine };
export const W390: Story = { name: "390 — 넘침 없음 · 한 줄", globals: at(390), play: oneLine };
export const W640: Story = { name: "640 — 넘침 없음", ...custom(640), play: fits };
export const W1440: Story = { name: "1440 — 넘침 없음", ...custom(1440), play: fits };

export const First: Story = {
  name: "처음 화면 — 100만 원 · 하루 10만 원 · 순위 · 예산 넘는 곳 · 뺀 도시",
  play: async () => {
    await expect(title().textContent).toBe("100만 원이면 어디로");
    await expect(budgetField().value.replace(/,/g, "")).toBe("1000000");
    await expect(dailyField().value.replace(/,/g, "")).toBe("100000");
    await expect(lit()).toEqual(["100만"]);
    await expect(current(), "/budget 은 지금 페이지 칩이 없음").toEqual([]);
    await expect(answer().textContent).toBe(sentence("100만", 4));
    await expect(summary().textContent).toContain("4곳");
    await expect(summary().textContent).toContain("7곳 중 예산 안");
    await expect(summary().textContent).toContain("1위 하노이 66만 4천원");
    const list = byId(page(), "budget-list");
    const order = [...list.querySelectorAll<HTMLElement>('[data-testid="budget-row"], [data-testid="budget-sep"]')].map((e) => e.dataset.city ?? e.textContent?.trim());
    await expect(order).toEqual(["하노이", "다낭", "방콕", "타이베이", "예산을 넘는 곳 3곳", "도쿄", "쿠알라룸푸르", "뉴욕"]);
    await expect(row("타이베이").textContent).toContain("물가 IMF");
    await expect(row("하노이").textContent).not.toContain("물가 IMF");
    await expect(byId(page(), "budget-skipped").textContent).toMatch(/물가 자료가 없어 뺀 도시.*파리/);
    await expect(page().textContent).not.toMatch(/시안|예시 항공권/);
    await expect(page().textContent).not.toMatch(/\p{Regional_Indicator}/u);
    for (const r of all("budget-row")) await expect(r.querySelector("svg"), r.dataset.city).not.toBeNull();
  },
};

const typing: Play = async () => {
  const before = size();
  const same = async (what: string) => {
    await waitFor(() => expect(size(), what).toEqual(before)); // 짧은 전환이 끝난 뒤
    await expect(overflowX(), what).toBeLessThanOrEqual(0);
    await expect(spill(page()), what).toEqual([]);
    await expect(page().textContent, what).not.toMatch(/NaN|Infinity|undefined/);
  };
  for (const [text, won, within] of [["50만", "500000", 0], ["200만", "2000000", 6], ["300만", "3000000", 7], ["100만", "1000000", 4]] as const) {
    await type(budgetField(), won);
    await waitFor(() => expect(title().textContent).toBe(`${text} 원이면 어디로`));
    await expect(lit()).toEqual([text]);
    await expect(answer().textContent).toBe(sentence(text, within));
    await expect(summary().textContent).toContain(`${within}곳`);
    await expect(byId(page(), "budget-sep").textContent).toContain(`${7 - within}곳`);
    await same(text);
  }
  await type(budgetField(), "1500000");
  await waitFor(() => expect(title().textContent).toBe("150만 원이면 어디로"));
  await expect(lit()).toEqual([]);
  await expect(answer().textContent).toMatch(/^12월 9일 기준 150만원으로 갈 수 있는 곳 \d+곳$/);
  await same("직접 입력");
  await type(dailyField(), "200000");
  await waitFor(() => expect(row("하노이").textContent).toContain("98만 6천원"));
  await same("하루 쓰는 돈");
  await type(budgetField(), "");
  await same("예산 비움");
  await type(budgetField(), "100000");
  await type(dailyField(), "500000");
  await same("모두 모자람");
};
export const Typing: Story = { name: "입력 — 값이 바뀌어도 높이 · 줄 수 그대로", play: typing };
export const TypingPhone: Story = { name: "입력 — 390", globals: at(390), play: typing };
export const TypingNarrow: Story = { name: "입력 — 270", globals: at(270), play: typing };

export const Access: Story = {
  name: "접근성 — 입력 이름 · 칩 링크 · 알림 · 막대 값 · 키보드 · 모션 줄이기",
  play: async () => {
    await expect(budgetField()).toHaveAccessibleName(/예산/);
    await expect(dailyField()).toHaveAccessibleName(/하루 쓰는 돈/);
    await expect(summary().getAttribute("aria-live")).toBe("polite");
    await expect(chips().map((b) => b.textContent?.trim())).toEqual(["50만", "100만", "200만", "300만"]);
    await expect(chips().map((b) => b.getAttribute("href"))).toEqual(["/budget/50", "/budget/100", "/budget/200", "/budget/300"]);
    const bar = byId(row("하노이"), "budget-bar");
    await expect(bar).toHaveAccessibleName(/하노이.*항공권 342,000원.*체류비 322,000원.*합계 664,000원/);
    budgetField().focus();
    await userEvent.tab();
    await expect(document.activeElement).toBe(dailyField());
    await userEvent.tab();
    await expect(document.activeElement).toBe(chip("50만"));
    for (const text of ["100만", "200만", "300만"]) {
      await userEvent.tab();
      await expect(document.activeElement).toBe(chip(text));
    }
    for (const el of page().querySelectorAll("*")) {
      const s = getComputedStyle(el);
      if (s.animationName !== "none") await expect(parseFloat(s.animationDuration)).toBeLessThanOrEqual(0.001);
      for (const d of s.transitionDuration.split(",")) await expect(parseFloat(d)).toBeLessThanOrEqual(0.001);
    }
  },
};

export const AmountPage: Story = {
  name: "금액별 페이지(200만) — 지금 칩 표시 · 지금 칩을 누르면 금액이 되돌아옴",
  render: () => <BudgetPage calendar={CALENDAR} levels={LEVELS} pageBudget={2_000_000} />,
  play: async () => {
    await expect(budgetField().value.replace(/,/g, "")).toBe("2000000");
    await expect(title().textContent).toBe("200만 원이면 어디로");
    await expect(answer().textContent).toBe(sentence("200만", 6));
    await expect(current()).toEqual(["200만"]);
    await type(budgetField(), "1500000");
    await waitFor(() => expect(lit()).toEqual([]));
    await expect(current(), "주소는 그대로라 지금 칩 표시도 그대로").toEqual(["200만"]);
    // 스토리북의 링크는 보통 a 라 주소 이동만 막고 누름
    page().addEventListener("click", (e) => e.preventDefault());
    await userEvent.click(chip("200만"));
    await waitFor(() => expect(budgetField().value.replace(/,/g, "")).toBe("2000000"));
    await expect(lit()).toEqual(["200만"]);
  },
};

export const Failed: Story = {
  name: "자료를 받지 못함 — 숫자를 만들지 않음",
  globals: at(270),
  render: () => <BudgetPage calendar={null} levels={null} />,
  play: async () => {
    await expect(page().textContent?.split("자료를 받지 못했습니다"), "본문에 한 번만").toHaveLength(2);
    await expect(summary().textContent).toContain("–");
    await expect(all("budget-row")).toHaveLength(0);
    await expect(summary().textContent).not.toMatch(/\d/);
    await expect(answer().textContent?.trim(), "첫 문장 없음").toBe("");
    await expect(answer().getAttribute("aria-hidden")).toBe("true");
    await expect(overflowX()).toBeLessThanOrEqual(0);
  },
};

/** 도시마다 받은 날이 다르고 두 자리 날짜 — 기준일 줄이 가장 길 때 */
const SPREAD = { ...CALENDAR, cities: CALENDAR.cities.map((c, i) => ({ ...c, fetchedOn: i % 2 ? "2026-11-30" : "2026-12-28" })) };
const spread: Play = async () => {
  const note = leaf(narrow() ? "항공권 11.30~12.28 · 체류비 어림" : "항공권 11.30 ~ 12.28 받은 값 · 체류비는 어림값");
  await expect(note).toBeTruthy();
  await expect(note.checkVisibility()).toBe(true);
  await readable(note);
  await expect(lines(note), "기준일 줄").toBe(1);
  const line = note.closest("p")!;
  await expect(line.scrollWidth, "잘리지 않음").toBeLessThanOrEqual(line.clientWidth);
  await expect(overflowX()).toBeLessThanOrEqual(0);
  await expect(spill(page())).toEqual([]);
};
const spreadStory = (name: string, globals: ReturnType<typeof at>): Story => ({ name, globals, render: () => <BudgetPage calendar={SPREAD} levels={LEVELS} />, play: spread });
export const Spread270: Story = spreadStory("받은 날이 다름 — 270 에서 한 줄 · 잘리지 않음", at(270));
export const Spread390: Story = spreadStory("받은 날이 다름 — 390", at(390));

const stacked = (below: boolean): Play => async () => {
  for (const r of all("budget-row").filter((r) => r.checkVisibility())) {
    const name = [...r.querySelectorAll<HTMLElement>("*")].find((e) => e.textContent === r.dataset.city)!;
    const total = byId(r, "budget-total");
    if (below) await expect(rect(total).top).toBeGreaterThanOrEqual(rect(name).bottom - 1);
    else await expect(rect(total).left).toBeGreaterThan(rect(name).right);
  }
};
export const Below360: Story = { name: "359 — 합계가 도시 이름 아래 @design", ...custom(359), play: stacked(true) };
export const From360: Story = { name: "360 — 합계가 도시 이름 옆 @design", ...custom(360), play: stacked(false) };
export const Look: Story = {
  name: "칩 44px · 요약 카드 바탕 @design",
  play: async () => {
    for (const b of chips()) await expect(Math.round(rect(b).height)).toBeGreaterThanOrEqual(44);
    await expect(getComputedStyle(summary()).backgroundColor).toBe(colorIn(page(), "var(--hav-pin-ink)"));
  },
};

// 작업 0620 — 맨 아래 자주 묻는 질문 · 첫 질문은 고른 금액을 따라감
const items = (budget: number) => budgetFaq(rankBudget({ calendar: CALENDAR, levels: LEVELS, budget, daily: DEFAULT_DAILY }), budget, DEFAULT_DAILY);
const faq: Play = async () => {
  await faqWorks("budget-faq", items(1_000_000));
};
export const Faq: Story = { name: "자주 묻는 질문 — 셋 · 1280 앞 둘 펼침 · 키보드", globals: at(1280), play: faq };
export const Faq270: Story = { name: "270 · 자주 묻는 질문 — 모두 닫힘 · 넘침 없음", globals: at(270), play: faq };
export const FaqFollows: Story = {
  name: "390 · 예산을 바꾸면 첫 질문과 답이 바뀌고 위 자리는 그대로",
  globals: at(390),
  play: async () => {
    const section = () => faqSection("budget-faq")!;
    const first = () => section().querySelector('[data-testid="faq-item"]')!;
    const top = () => Math.round(rect(section()).top + window.scrollY);
    const before = top();
    for (const [won, budget] of [["2000000", 2_000_000], ["500000", 500_000]] as const) {
      await type(budgetField(), won);
      await waitFor(() => expect(first().querySelector("summary")!.firstChild!.textContent).toBe(items(budget)[0]!.q));
      await expect(first().querySelector("p")!.textContent).toBe(items(budget)[0]!.a);
      await waitFor(() => expect(top()).toBe(before));
    }
  },
};

// 작업 0642 — 휴대폰은 상위 5곳 · "N곳 모두 보기" 시트에 전체 목록과 나눔 줄
const allSheet = (close: "close" | "escape"): Play => async () => {
  await expect(all("budget-row").filter((r) => r.checkVisibility()).map((r) => r.dataset.city)).toEqual(["하노이", "다낭", "방콕", "타이베이", "도쿄"]);
  await expect(byId(page(), "budget-sep")).not.toBeVisible();
  const row = document.querySelector<HTMLElement>('[data-testid="more-row"][data-row="all"]')!;
  await expect(row.textContent).toContain("7곳 모두 보기");
  row.scrollIntoView({ block: "center" });
  const place = () => [document.documentElement.scrollHeight, Math.round(window.scrollY)];
  const before = place();
  const sheet = await openMore("all");
  await expect(all("budget-row", sheet).map((r) => r.dataset.city)).toEqual(["하노이", "다낭", "방콕", "타이베이", "도쿄", "쿠알라룸푸르", "뉴욕"]);
  for (const r of all("budget-row", sheet)) await expect(r).toBeVisible();
  await expect(byId(sheet, "budget-sep")).toBeVisible();
  await expect(byId(sheet, "budget-sep").textContent).toBe("예산을 넘는 곳 3곳");
  await expect(doubledIds()).toEqual([]);
  await expect(overflowX()).toBeLessThanOrEqual(0);
  await closeMore("all", close);
  await expect(place(), "페이지 높이 · 위치 그대로").toEqual(before);
};
export const All270: Story = { name: "270 · 다섯 곳 · 모두 보기 시트 · ✕", globals: at(270), play: allSheet("close") };
export const All390: Story = { name: "390 · 다섯 곳 · 모두 보기 시트 · Esc", globals: at(390), play: allSheet("escape") };
export const FewCities: Story = {
  name: "390 · 5곳 이하면 더 보기 줄 없음",
  globals: at(390),
  render: () => <BudgetPage calendar={{ ...CALENDAR, cities: CALENDAR.cities.slice(0, 4) }} levels={LEVELS} />,
  play: async () => {
    await expect(all("budget-row").length).toBeLessThanOrEqual(5);
    await expect(document.querySelector('[data-testid="more-row"]')).toBeNull();
  },
};
