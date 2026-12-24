// 홈 hero 캐러셀 · 12월 동남아 두 장 — e2e home-carousel · home-sea · home-placeholder · rate-ticker 에서 옮김 (작업 0508)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { byId, lines, overflowX, rect } from "../_play/page";
import { latestAll } from "../_fixtures/currencies";
import { at, custom, pixel } from "../_play/viewport";
import { HomePage, onHome } from "./page";

const meta = {
  title: "운영/home/캐러셀 · 동남아",
  parameters: { layout: "fullscreen" },
  globals: at(1280),
  beforeEach: onHome,
  render: () => <HomePage />,
} satisfies Meta;
export default meta;

type Story = StoryObj;
type Play = NonNullable<Story["play"]>;

const doc = () => document.body;
const id = (name: string) => byId(doc(), name);
const all = (name: string, root: ParentNode = document) => [...root.querySelectorAll<HTMLElement>(`[data-testid="${name}"]`)];
const IDS = ["card", "board", "sea"] as const;
type Slide = (typeof IDS)[number];
const slide = (key: Slide) => document.querySelector<HTMLElement>(`[data-testid="hero-slide"][data-slide="${key}"]`)!;
const tab = (key: Slide) => document.querySelector<HTMLElement>(`[data-testid="hero-tab"][data-slide="${key}"]`)!;
const activeSlide = () => document.querySelector<HTMLElement>('[data-testid="hero-slide"][data-active="true"]')?.dataset.slide;
const ready = () => waitFor(() => expect(id("hero-carousel")).toBeVisible());
async function show(key: Slide) {
  await ready();
  await userEvent.click(tab(key));
  await waitFor(() => expect(activeSlide()).toBe(key));
}
// 작업 0553: 페이지 제목(h1)은 캐러셀 위 하나 · 슬라이드 제목은 h2 — 보이는 장 제목(h2)도 하나
const shownH1 = () => [...document.querySelectorAll("#main h1")].filter((e) => e.checkVisibility({ checkVisibilityCSS: true })).length;
const shownSlideTitles = () => [...document.querySelectorAll('#sea-card-title, #sea-board-title, #timing-title')].filter((e) => e.tagName === "H2" && e.checkVisibility({ checkVisibilityCSS: true })).length;

export const Names: Story = {
  name: "세 장 순서 · 영역 · 장 이름 · 점 단추 · h1 하나 · 장 제목 h2 하나",
  play: async () => {
    await ready();
    await expect(all("hero-slide").map((e) => e.dataset.slide)).toEqual([...IDS]);
    await expect(activeSlide()).toBe("card");
    await expect(document.documentElement).toHaveAttribute("data-hero", "sea");
    const region = within(doc()).getByRole("region", { name: "오늘의 여행 소식" });
    await expect(region).toHaveAttribute("aria-roledescription", "캐러셀");
    for (const [i, key] of IDS.entries()) {
      await expect(slide(key)).toHaveAttribute("role", "group");
      await expect(slide(key)).toHaveAttribute("aria-roledescription", "장");
      await expect(slide(key).getAttribute("aria-label")).toMatch(new RegExp(`^${i + 1} / 3 · \\S`));
      await expect(tab(key)).toHaveAccessibleName(expect.stringMatching(new RegExp(`^${i + 1}번째 장: \\S`)));
    }
    await expect(slide("card").getAttribute("aria-label")).toMatch(/12월엔 동남아로/);
    for (const key of IDS) {
      await show(key);
      for (const other of IDS) await expect(tab(other).getAttribute("aria-current") === "true").toBe(other === key);
      await waitFor(() => expect(shownH1()).toBe(1), { timeout: 3000 });
      await waitFor(() => expect(shownSlideTitles()).toBe(1), { timeout: 3000 });
      await expect(slide(key)).not.toHaveAttribute("inert");
      for (const other of IDS.filter((x) => x !== key)) {
        await expect(slide(other)).toHaveAttribute("inert", "");
        await expect(slide(other)).toHaveAttribute("aria-hidden", "true");
      }
    }
    const carousel = within(id("hero-carousel"));
    await expect(carousel.queryAllByRole("tab")).toHaveLength(0);
    await expect(carousel.queryAllByRole("tablist")).toHaveLength(0);
    await expect(id("hero-prev")).toHaveAccessibleName("이전 장");
    await expect(id("hero-next")).toHaveAccessibleName("다음 장");
  },
};

export const Pause: Story = {
  name: "키보드(Enter)로 자동 넘김 멈춤",
  beforeEach: () => {
    const real = window.matchMedia.bind(window);
    window.matchMedia = (q: string) => (q.includes("prefers-reduced-motion") ? Object.assign(real("not all"), {}) : real(q));
    return () => {
      window.matchMedia = real;
    };
  },
  play: async () => {
    await ready();
    await waitFor(() => expect(id("hero-play")).not.toHaveAccessibleName("자동 넘김 재생"));
    id("hero-play").focus();
    await userEvent.keyboard("{Enter}");
    await expect(id("hero-play")).toHaveAccessibleName("자동 넘김 재생");
    await expect(id("hero-play")).toHaveFocus();
  },
};

export const Height: Story = {
  name: "1440 · 세 장을 넘겨도 높이 같음",
  ...custom(1440),
  play: async () => {
    await ready();
    await document.fonts.ready;
    const heights: number[] = [];
    for (const key of [...IDS, "card"] as const) {
      await show(key);
      await new Promise((r) => setTimeout(r, 700));
      heights.push(rect(id("hero-carousel")).height);
    }
    await expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(1);
  },
};

const ticker = (height: number): Play => async () => {
  await ready();
  await expect(all("rate-ticker")).toHaveLength(1);
  const t = id("rate-ticker");
  await expect(t).toHaveAttribute("data-variant", "hero");
  await expect(id("hero-carousel").contains(t)).toBe(true);
  await expect(Math.abs(rect(t).height - height)).toBeLessThanOrEqual(1);
  const active = document.querySelector('[data-testid="hero-slide"][data-active="true"]')!;
  await waitFor(() => expect(rect(t).top).toBeGreaterThanOrEqual(rect(active).bottom - 1));
  const tabs = document.querySelector('[data-testid="hero-tabs"]');
  if (tabs?.checkVisibility()) await expect(rect(t).top).toBeGreaterThanOrEqual(rect(tabs).bottom - 1);
  await expect(getComputedStyle(t).position).not.toBe("fixed");
};
export const Ticker: Story = { name: "hero 아래 환율 띠 52 · 바닥 고정 아님", play: ticker(52) };
export const TickerPhone: Story = { name: "휴대폰 · hero 아래 환율 띠 44", ...pixel, play: ticker(44) };

const chip = (city: string) => document.querySelector<HTMLElement>(`[data-testid="sea-chip"][data-city="${city}"]`)!;
const front = () => all("sea-postcard").filter((e) => e.dataset.front === "true");
const live = (selector: string) => [...id("sea-card").querySelectorAll<HTMLElement>(selector)].map((e) => e.dataset.testid);

export const Chips: Story = {
  name: "엽서 칩 Enter · Space · 알림 한 줄 · 높이 그대로",
  play: async () => {
    await show("card");
    await expect(live('[aria-live]:not([aria-live="off"]), [role="status"]')).toEqual(["sea-announce"]);
    const before = rect(id("hero-carousel")).height;
    for (const [city, key] of [["다낭", "{Enter}"], ["발리", " "], ["방콕", "{Enter}"], ["세부", "{Enter}"]] as const) {
      chip(city).focus();
      await userEvent.keyboard(key);
      await waitFor(() => expect(front().map((e) => e.dataset.city)).toEqual([city]), { timeout: 4000 });
      await expect(chip(city)).toHaveFocus();
      await expect(chip(city)).toHaveAttribute("aria-pressed", "true");
      await expect(id("sea-facts")).toHaveTextContent(city);
      await expect(id("sea-announce")).toHaveAttribute("aria-live", "polite");
      await waitFor(() => expect(id("sea-announce")).toHaveTextContent(city));
      await expect(id("sea-announce")).toHaveTextContent("환율");
      await expect(id("sea-announce").textContent!.length).toBeLessThan(60);
      for (const wait of [100, 900]) {
        await new Promise((r) => setTimeout(r, wait));
        await expect(Math.abs(rect(id("hero-carousel")).height - before)).toBeLessThanOrEqual(0.5);
      }
    }
  },
};

export const Search: Story = {
  name: "'동남아' 21곳 · 화살표 · 씨엠립 안내",
  play: async () => {
    await show("card");
    const input = id("sea-search");
    await userEvent.type(input, "동남아");
    const list = () => within(id("sea-card")).getByRole("listbox");
    await waitFor(() => expect(within(list()).getAllByRole("option")).toHaveLength(21));
    await expect(input).toHaveAttribute("aria-controls", list().id);
    for (let i = 0; i < 21; i++) {
      await userEvent.keyboard("{ArrowDown}");
      await waitFor(() => {
        const active = list().querySelector('[role="option"][aria-selected="true"]')!;
        return expect(Math.max(rect(list()).top - rect(active).top, rect(active).bottom - rect(list()).bottom)).toBeLessThanOrEqual(1);
      });
    }
    await userEvent.clear(input);
    await userEvent.type(input, "씨엠립");
    await waitFor(() => expect(within(doc()).getAllByRole("option", { name: /씨엠립/ })[0]).toBeVisible());
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(id("sea-announce")).toHaveTextContent("확인되지 않습니다"));
    await expect(live('[aria-live]:not([aria-live="off"]), [role="status"], [role="alert"]')).toEqual(["sea-announce"]);
  },
};

const CODES = ["BKK", "DAD", "DPS", "CXR", "CEB", "SIN"];
const CITIES = ["방콕", "다낭", "발리", "나트랑", "세부", "싱가포르"];
/** aria-hidden 을 뺀 글 */
const spoken = (el: Element) => {
  const copy = el.cloneNode(true) as Element;
  copy.querySelectorAll('[aria-hidden="true"]').forEach((x) => x.remove());
  return (copy.textContent ?? "").replace(/\s+/g, " ").trim();
};
const board = (heads: RegExp[]): Play => async () => {
  await show("board");
  const view = within(id("sea-board"));
  await waitFor(() => expect(view.getAllByRole("table")).toHaveLength(1), { timeout: 3000 });
  const columns = view.getAllByRole("columnheader");
  await expect(columns).toHaveLength(heads.length);
  for (const [i, head] of heads.entries()) await expect(columns[i]).toHaveTextContent(head);
  await expect(all("sea-board-row").map((e) => e.dataset.code)).toEqual(CODES);
  const rows = view.getAllByRole("rowheader");
  await expect(rows).toHaveLength(6);
  await expect(rows.map(spoken)).toEqual(CITIES);
};
export const Board: Story = { name: "안내판 낭독 표 · 도시 이름 한 번", play: board([/도시|도착/, /1만원이면/, /물가/, /환율/]) };
export const BoardPhone: Story = { name: "휴대폰 · 안내판 표(환율 칸 숨김)", ...pixel, play: board([/도시|도착/, /1만원이면/, /물가/]) };

/** 안내 글 폭 − 입력칸 안쪽 폭 (양수 = 잘림) */
const over = (el: HTMLInputElement) => {
  const s = getComputedStyle(el);
  const span = document.body.appendChild(document.createElement("span"));
  span.textContent = el.placeholder;
  Object.assign(span.style, { position: "absolute", visibility: "hidden", whiteSpace: "pre", font: s.font, letterSpacing: s.letterSpacing });
  const w = rect(span).width;
  span.remove();
  return w - (el.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight));
};
const placeholder = (width: number): Story => ({
  name: `${width} · 엽서 검색 안내 글이 한 줄에 다 보임`,
  ...custom(width),
  play: async () => {
    await show("card");
    await document.fonts.ready;
    const input = id("sea-search") as HTMLInputElement;
    await expect(input).toHaveAttribute("placeholder", "동남아 도시 검색");
    await expect(input).toHaveAttribute("aria-label", "동남아 도시 검색");
    // 폭을 재는 임시 글이 DOM 을 바꾸므로 waitFor 대신 한 번 잠깐 기다림
    await new Promise((r) => setTimeout(r, 300));
    await expect(over(input)).toBeLessThanOrEqual(0);
    await expect(parseFloat(getComputedStyle(input).fontSize)).toBeGreaterThanOrEqual(12);
  },
});
export const Placeholder270: Story = placeholder(270);
export const Placeholder375: Story = placeholder(375);
export const Placeholder400: Story = placeholder(400);
export const Placeholder640: Story = placeholder(640);
export const Placeholder900: Story = placeholder(900);
export const Placeholder1440: Story = placeholder(1440);
export const ChipsPhone: Story = { ...Chips, name: "휴대폰 · 엽서 칩 · 알림 한 줄 · 높이 그대로", ...pixel };
export const Height820: Story = { ...Height, name: "820 · 세 장을 넘겨도 높이 같음", ...custom(820, 1100) };
export const Height390: Story = { ...Height, name: "390 · 세 장을 넘겨도 높이 같음", ...custom(390, 844) };

// 작업 0592 (#840) — 홈 여행지 카드의 고시 기준 줄은 휴대폰 폭에서 한 줄 (방콕 = 수출입은행 · 다낭 = 한국은행 ECOS · 예비는 출처를 바꿔 그림)
const PUBLIC_LATEST = { ...latestAll, rates: latestAll.rates.map((r) => ({ ...r, source: "frankfurter" as const })) };
const noticeLine = (width: 270 | 320 | 390, city: string, want: string, latest = latestAll): Story => ({
  name: `${width} · ${city} 카드 '${want}' 한 줄`,
  globals: at(width),
  render: () => <HomePage latest={latest} />,
  play: async () => {
    await show("card");
    await document.fonts.ready;
    await userEvent.click(chip(city));
    await waitFor(() => expect(id("sea-facts")).toHaveTextContent(city));
    const notice = id("sea-facts-notice");
    await waitFor(() => expect(notice).toHaveTextContent(`${want} · 실시간 시세 미반영`));
    await expect(lines(notice), `${width} 폭 줄 수: ${notice.textContent}`).toBe(1);
    await expect(overflowX()).toBeLessThanOrEqual(0);
  },
});
export const CardNotice270 = noticeLine(270, "방콕", "오전 고시 환율");
export const CardNotice320 = noticeLine(320, "방콕", "오전 고시 환율");
export const CardNotice390 = noticeLine(390, "방콕", "오전 고시 환율");
export const CardNoticeEcos270 = noticeLine(270, "다낭", "한국은행 환율");
export const CardNoticeEcos320 = noticeLine(320, "다낭", "한국은행 환율");
export const CardNoticeEcos390 = noticeLine(390, "다낭", "한국은행 환율");
export const CardNoticePublic270 = noticeLine(270, "방콕", "공개 환율", PUBLIC_LATEST);
export const CardNoticePublic320 = noticeLine(320, "방콕", "공개 환율", PUBLIC_LATEST);
export const CardNoticePublic390 = noticeLine(390, "방콕", "공개 환율", PUBLIC_LATEST);

// 작업 0644 (#938) — 휴대폰 첫 장: 카드 아래 ~ 넘김 줄(점 · 재생 단추) 위 16 ~ 32px (안내판 장이 높이를 늘리지 않음)
/** 장에서 눈에 보이는 내용의 아래끝 — 글 · 입력 · 테두리 · 면 색이 있는 상자 (장 뒤 배경 칠은 뺌) */
const contentBottom = (root: HTMLElement) => {
  let bottom = 0;
  for (const e of root.querySelectorAll<HTMLElement>("*")) {
    if (!e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || e.closest('[aria-hidden="true"], .sr-only')) continue;
    const r = rect(e);
    if (r.width <= 1 || r.height <= 1) continue;
    const drawn = parseFloat(getComputedStyle(e).borderBottomWidth) > 0 || /^(INPUT|BUTTON|IMG)$/.test(e.tagName) || [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim());
    if (drawn) bottom = Math.max(bottom, r.bottom);
  }
  return bottom;
};
const navTop = () => Math.min(...["hero-tabs", "hero-play"].map((name) => rect(id(name)).top));
const phoneGap = (width: number): Story => ({
  name: `${width} · 카드 아래 ~ 넘김 줄 16 ~ 32px · 안내판 단추 44px`,
  ...custom(width, 844),
  play: async () => {
    await show("card");
    await document.fonts.ready;
    await new Promise((r) => setTimeout(r, 900));
    const gap = navTop() - contentBottom(slide("card"));
    await expect(gap, "카드 아래 빈칸").toBeGreaterThanOrEqual(16);
    await expect(gap, "카드 아래 빈칸").toBeLessThanOrEqual(32);
    for (const key of ["board", "sea"] as const) {
      await show(key);
      await new Promise((r) => setTimeout(r, 900));
      await expect(navTop() - contentBottom(slide(key)), `${key} 장이 넘김 줄과 안 겹침`).toBeGreaterThanOrEqual(16);
      if (key === "board") {
        const ctas = [...slide(key).querySelectorAll<HTMLElement>("a, button")].filter((e) => e.checkVisibility());
        await expect(ctas.length, "안내판 단추").toBeGreaterThanOrEqual(2);
        for (const cta of ctas) await expect(rect(cta).height, cta.textContent!).toBeGreaterThanOrEqual(44);
        await expect(overflowX()).toBeLessThanOrEqual(0);
      }
    }
  },
});
export const Gap270: Story = phoneGap(270);
export const Gap390: Story = phoneGap(390);
export const Gap639: Story = phoneGap(639);
export const Height270: Story = { ...Height, name: "270 · 세 장을 넘겨도 높이 같음", ...custom(270, 844) };
export const Height639: Story = { ...Height, name: "639 · 세 장을 넘겨도 높이 같음", ...custom(639, 844) };

// 작업 0644 리뷰 — 320 · 360: 긴 도시 이름 · 긴 금액(싱가포르 달러 · 20만 동 이상)에서도 도시 · 금액 · 물가 칸이 안 겹침
const LONG_LATEST = { ...latestAll, rates: latestAll.rates.map((r) => (r.currency === "VND" ? { ...r, baseRate: 4.5 } : r)) };
/** 칸 상자가 아니라 그 안에 실제로 그려진 글의 좌우 끝 */
const drawnX = (cell: Element) => {
  const range = document.createRange();
  range.selectNodeContents(cell);
  const boxes = [...range.getClientRects()].filter((r) => r.width > 1);
  return { left: Math.min(...boxes.map((r) => r.left)), right: Math.max(...boxes.map((r) => r.right)) };
};
const longRows = (width: number): Story => ({
  name: `${width} · 안내판 긴 값 · 도시 이름 한 줄 · 칸 안 겹침`,
  ...custom(width, 844),
  render: () => <HomePage latest={LONG_LATEST} />,
  play: async () => {
    await show("board");
    await document.fonts.ready;
    await new Promise((r) => setTimeout(r, 1500));
    const rows = all("sea-board-row", slide("board"));
    await expect(rows).toHaveLength(6);
    await expect(id("sea-board").textContent).toContain("싱가포르 달러");
    await expect(id("sea-board").textContent).toMatch(/2\d{2},\d{3}/);
    for (const row of rows) {
      const city = row.querySelector<HTMLElement>(".sb-city")!;
      await expect(lines(city), city.textContent!).toBe(1);
      const [place, amount, price] = [".sb-place", ".sb-amt", ".sb-price"].map((s) => drawnX(row.querySelector(s)!));
      await expect(place.right, `${city.textContent}: 도시 ↔ 금액`).toBeLessThanOrEqual(amount.left + 0.5);
      await expect(amount.right, `${city.textContent}: 금액 ↔ 물가`).toBeLessThanOrEqual(price.left + 0.5);
      await expect(price.right, `${city.textContent}: 줄 안`).toBeLessThanOrEqual(rect(row).right + 0.5);
    }
  },
});
export const LongRows320: Story = longRows(320);
export const LongRows360: Story = longRows(360);
