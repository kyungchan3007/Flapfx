// 여행 타이밍 — 탑승권 · 선 그래프 · 달력 · 도시 칩 · e2e flights-* · a11y-name-match · airfare-calendar 에서 옮김 (작업 0508)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { flightsFaq } from "@/features/flights/flights-faq";
import { FlightsPage } from "@/features/flights/flights-page";
import { setPathname } from "../../mocks/next-navigation";
import { airfare, fxMonthly, travel } from "../_fixtures/flights";
import { finishAnimations, frames } from "../../../ui/stories/_play/clock";
import { colorIn } from "../_play/color";
import { faqSection, faqWorks } from "../_play/faq";
import { fullMotion } from "../_play/motion";
import { closeMore, openMore } from "../_play/more";
import { byId, lines, overflowX, rect, round, spill } from "../_play/page";
import { at, custom, pixel } from "../_play/viewport";

const meta = {
  title: "운영/flights/여행 타이밍",
  parameters: { layout: "fullscreen" },
  globals: at(1280),
  beforeEach: () => {
    window.scrollTo(0, 0);
    setPathname("/flights");
    return () => {
      setPathname("/currencies");
      window.scrollTo(0, 0);
    };
  },
  render: () => <FlightsPage travel={travel} fxMonthly={fxMonthly} airfare={airfare} />,
} satisfies Meta;
export default meta;

type Story = StoryObj;

const doc = () => document.body;
const id = (name: string) => byId(doc(), name);
const all = (name: string) => [...document.querySelectorAll<HTMLElement>(`[data-testid="${name}"]`)];
const ready = () => waitFor(() => expect(id("airfare-section")).toBeVisible());
const text = (el: Element) => (el.textContent ?? "").trim();
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const chart = () => byId(id("travel-graph"), "line-chart");
async function drawn() {
  await ready();
  chart().scrollIntoView({ block: "center" });
  await waitFor(() => expect(chart()).toHaveAttribute("data-state", "done"), { timeout: 15000 });
}

const barNames: Story["play"] = async () => {
  await ready();
  // 휴대폰은 구역이 접혀 있어 "달마다 항공료 지수" 시트의 달 단추를 봄 (작업 0642)
  const phone = window.innerWidth < 640;
  const root: ParentNode = phone ? await openMore("window") : document;
  const rows = [...root.querySelectorAll<HTMLElement>(`[data-testid="${phone ? "window-sheet-month" : "window-month"}"]`)];
  await expect(rows).toHaveLength(12);
  for (const r of rows) {
    await expect(r).toBeVisible();
    await expect(r).not.toHaveAttribute("aria-label");
    await expect(r.innerText.replace(/\s+/g, " ").trim().startsWith(`${r.dataset.month}월`)).toBe(true);
  }
  if (phone) await closeMore("window");
};

export const Names: Story = {
  name: "낭독 이름 — 달 막대 · 더보기 · 가장 싼 날 · 달력 날짜 · 구역 순서",
  play: async (ctx) => {
    await barNames(ctx);
    const more = id("airfare-more");
    await expect(more).toHaveTextContent("▼");
    await expect([...more.querySelectorAll('[aria-hidden="true"]')].filter((e) => e.textContent?.includes("▼"))).toHaveLength(1);
    const chips = all("airfare-top-chip");
    await expect(chips.length).toBeGreaterThan(0);
    for (const chip of chips) {
      const [rank, short] = [text(chip.querySelector("small")!), text(chip.querySelector("b")!)];
      await expect(chip).toHaveAccessibleName(new RegExp(`^${rank} \\d+/\\d+\\([일월화수목금토]\\) ${esc(short)}\\s*·\\s*${rank}위 \\d+월 \\d+일 출발 [\\d,]+원$`));
    }
    for (const cell of all("airfare-day").slice(0, 8)) {
      const head = ["wd", "dt", "pr"].map((k) => text(byId(cell, `airfare-day-${k}`))).join(" ");
      await expect(cell).toHaveAccessibleName(new RegExp(`^${esc(head)}\\s*·\\s*\\d+월 \\d+일\\([일월화수목금토]\\) 출발 [\\d,]+원( · 가장 저렴한 날)?$`));
    }
    await expect(all("flights-hero")).toHaveLength(1);
    await expect(all("flights-ticket")).toHaveLength(1);
    await expect(id("window-section").nextElementSibling).toBe(id("airfare-section"));
    const follows = (a: string, b: string) => Boolean(id(a).compareDocumentPosition(id(b)) & Node.DOCUMENT_POSITION_FOLLOWING);
    await expect([follows("flights-hero", "window-section"), follows("window-section", "airfare-section")]).toEqual([true, true]);
  },
};
export const BarNamesNarrow: Story = { name: "375 · 달 막대 이름", globals: at(375), play: barNames };

const graph = (minHeight: number): Story["play"] => async () => {
  await drawn();
  const svg = chart();
  const outside = () => {
    const b = rect(svg);
    return [...svg.querySelectorAll("text")].filter((t) => {
      const r = rect(t);
      return r.width > 0 && r.height > 0 && (r.left < b.left - 1 || r.right > b.right + 1 || r.top < b.top - 1 || r.bottom > b.bottom + 1);
    }).map((t) => t.textContent);
  };
  await waitFor(() => expect(outside()).toEqual([]), { timeout: 6000 });
  const [g, ticket] = [rect(svg), rect(id("flights-ticket"))];
  await expect(g.left).toBeGreaterThanOrEqual(-1);
  await expect(g.right).toBeLessThanOrEqual(window.innerWidth + 1);
  await expect(overflowX()).toBeLessThanOrEqual(0);
  await expect(g.left).toBeGreaterThanOrEqual(ticket.left - 1);
  await expect(g.right).toBeLessThanOrEqual(ticket.right + 1);
  const hit = (p: DOMRect, q: DOMRect) => p.left < q.right && q.left < p.right && p.top < q.bottom && q.top < p.bottom;
  const boxes = [...svg.querySelectorAll('[data-testid="chart-end-bubble"] rect, [data-testid="chart-mark"] rect')].map(rect);
  boxes.forEach((p, i) => boxes.slice(i + 1).forEach((q) => expect(hit(p, q), "말풍선끼리 겹침").toBe(false)));
  await expect(g.height).toBeGreaterThanOrEqual(minHeight);
  const min = svg.querySelector('[data-testid="chart-mark"][data-kind="min"]')!;
  await expect(min).toBeVisible();
  const mb = rect(min);
  await expect(mb.left).toBeGreaterThanOrEqual(g.left - 1);
  await expect(mb.right).toBeLessThanOrEqual(g.right + 1);
  await expect(mb.bottom).toBeLessThanOrEqual(g.bottom + 1);
  for (const o of svg.querySelectorAll('[data-testid="chart-end-bubble"], [data-testid="chart-mark"][data-kind="max"]')) await expect(hit(mb, rect(o)), "최저 꼬리표 겹침").toBe(false);
};
export const Graph: Story = { name: "선 그래프 · 탑승권 안 · 글 · 말풍선 안 겹침", play: graph(360) };
// 640 미만은 지표 목록이라 그래프는 640 부터 (작업 0522)
export const GraphPhone: Story = { name: "640 · 선 그래프", ...custom(640), play: graph(260) };

export const Axis: Story = {
  name: "눈금 — 지수 + 원 일곱 개 · 왼쪽 여백 62",
  play: async () => {
    await drawn();
    const ticks = [...chart().querySelectorAll('[data-testid="chart-axis"] text')].map(text);
    await expect(ticks.filter((t) => /^\d{2,3}$/.test(t)).length).toBeGreaterThanOrEqual(5);
    await expect(ticks.filter((t) => /원$/.test(t))).toHaveLength(7);
    await expect(Math.min(...[...chart().querySelectorAll('[data-testid="chart-grid"] line')].map((l) => Number(l.getAttribute("x1"))))).toBe(62);
  },
};

const ticket = (phone: boolean): Story["play"] => async () => {
  await ready();
  const [card, g, nums] = ["flights-ticket", "travel-graph", "yoy-cards"].map((n) => id(n));
  await expect(id("travel-legend")).toHaveTextContent("국제항공료");
  await waitFor(() => expect(rect(g).left).toBeGreaterThanOrEqual(rect(card).left));
  await expect(rect(nums).right).toBeLessThanOrEqual(rect(card).right + 1);
  if (phone) {
    await expect(rect(nums).top).toBeGreaterThanOrEqual(rect(g).bottom - 1);
    await expect(rect(g).top).toBeLessThan(rect(id("travel-legend")).top);
    await expect(rect(id("travel-legend")).top).toBeLessThan(rect(nums).top);
  } else await expect(rect(nums).left).toBeGreaterThan(rect(g).right - 1);
  const board = byId(id("cheap-board"), "flap-board");
  await expect(board.getAttribute("aria-label")).toMatch(/^가장 저렴한 달 \d+월/);
  await expect(nums).toHaveTextContent("같은 달 평균 기준");
};
export const TicketPhone: Story = { name: "640 · 탑승권 · 그래프 → 범례 → 카드", ...custom(640), play: ticket(true) };
export const Ticket: Story = {
  name: "탑승권 한 장 · 점선 · 작은 글자판",
  play: async (ctx) => {
    await ticket(false)!(ctx);
    const card = id("flights-ticket");
    await expect(getComputedStyle(id("flights-back")).backgroundColor).toBe(colorIn(doc(), "var(--hav-surface-2)"));
    await expect(getComputedStyle(card).backgroundColor).toBe(colorIn(doc(), "var(--hav-card)"));
    await expect(all("flights-ticket-hole")).toHaveLength(0);
    const circles = [...card.querySelectorAll("*")].filter((e) => {
      const r = rect(e);
      const cs = getComputedStyle(e);
      return r.width >= 24 && Math.abs(r.width - r.height) < 2 && parseFloat(cs.borderTopLeftRadius) >= r.width / 2 - 1 && cs.backgroundColor !== colorIn(doc(), "transparent");
    });
    await expect(circles).toHaveLength(0);
    const split = getComputedStyle(id("yoy-cards").parentElement!);
    await expect([split.borderTopStyle, split.borderLeftStyle]).toContain("dashed");

    const board = byId(id("cheap-board"), "flap-board");
    const frame = getComputedStyle(board);
    await expect([frame.backgroundColor, frame.padding]).toEqual([colorIn(doc(), "transparent"), "0px"]);
    const month = board.getAttribute("aria-label")!.replace(/^가장 저렴한 달 /, "");
    const cells = [...board.querySelectorAll<HTMLElement>(":scope > span")];
    await expect(cells).toHaveLength(Array.from(month).length);
    for (const cell of cells) {
      await expect(Math.abs(rect(cell).height - 44)).toBeLessThanOrEqual(2);
    }
    const [bg, fg] = [getComputedStyle(cells[0]).backgroundColor, getComputedStyle(cells[0]).color];
    await expect(cells.every((c) => getComputedStyle(c).backgroundColor === bg && getComputedStyle(c).color === fg)).toBe(true);
    await expect([bg, fg]).toEqual([colorIn(doc(), "var(--hav-flap-cell)"), colorIn(doc(), "var(--hav-sun)")]);

    const padding = parseFloat(getComputedStyle(card.querySelector(":scope > div")!).paddingBottom);
    await waitFor(() => expect(rect(card).bottom - rect(id("travel-legend")).bottom).toBeLessThanOrEqual(padding + 40));
    await expect(rect(id("cheap-board")).height).toBeLessThanOrEqual(64);
  },
};

export const MorePane: Story = {
  name: "도시 더보기 판 · 자리 · 키보드",
  ...custom(1440),
  play: async () => {
    await ready();
    id("airfare-section").scrollIntoView();
    const more = () => id("airfare-more");
    const pane = () => id("airfare-pane");
    await waitFor(() => expect(more()).toBeVisible());
    const where = () => [rect(id("airfare-pass")).top + window.scrollY, rect(id("airfare-section")).height].map(round);
    const before = where();
    await expect(more()).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(more());
    await waitFor(() => expect(pane()).toBeVisible());
    await expect(more()).toHaveAttribute("aria-expanded", "true");
    await expect(more()).toHaveTextContent("접기 ▲");
    await expect(where()).toEqual(before);
    const rowBottom = Math.max(...[...all("airfare-chip"), more()].filter((e) => e.checkVisibility()).map((e) => rect(e).bottom));
    await waitFor(() => expect(Math.abs(rect(pane()).top - rowBottom - 6)).toBeLessThanOrEqual(2));
    await expect(rect(pane()).left).toBeGreaterThanOrEqual(0);
    await expect(rect(pane()).right).toBeLessThanOrEqual(window.innerWidth + 0.5);
    await expect(pane().scrollHeight <= pane().clientHeight + 1 || ["auto", "scroll"].includes(getComputedStyle(pane()).overflowY)).toBe(true);

    await userEvent.click(more());
    await waitFor(() => expect(pane()).not.toBeVisible());
    more().focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(pane()).toBeVisible());
    await userEvent.tab();
    await expect((document.activeElement as HTMLElement).dataset.testid).toBe("airfare-pane-chip");
    await expect(getComputedStyle(document.activeElement!).outlineStyle).not.toBe("none");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(pane()).not.toBeVisible());
    await expect(more()).toHaveFocus();
    await userEvent.keyboard(" ");
    await waitFor(() => expect(pane()).toBeVisible());
    await userEvent.keyboard(" ");
    await waitFor(() => expect(pane()).not.toBeVisible());
  },
};

export const TopDays: Story = {
  name: "가장 저렴한 날 3일 · Enter · 높이 같음",
  ...custom(1440),
  play: async () => {
    await ready();
    id("airfare-section").scrollIntoView();
    // 달력은 화면에 처음 들어온 것을 감지하면 가장 싼 날로 자리를 잡음 — 늦게 오면 고른 자리를 덮으므로 감지가 끝난 뒤 조작 (작업 0513)
    await frames(3);
    await waitFor(() => expect(all("airfare-top-chip")).toHaveLength(3));
    const before = rect(id("airfare-section")).height;
    for (const chip of all("airfare-top-chip").reverse()) {
      const depart = chip.dataset.depart!;
      chip.focus();
      await userEvent.keyboard("{Enter}");
      const cell = document.querySelector<HTMLElement>(`[data-testid="airfare-day"][data-depart="${depart}"]`)!;
      await waitFor(() => expect(cell).toHaveAttribute("aria-pressed", "true"));
      await expect(id("airfare-dep")).toHaveTextContent(`${depart.slice(5, 7)}.${depart.slice(8, 10)}`);
      await expect(chip).toHaveAttribute("aria-pressed", "true");
      await expect(all("airfare-top-chip").filter((c) => c.getAttribute("aria-pressed") === "true")).toHaveLength(1);
      await expect(chip).toHaveFocus();
      const strip = () => rect(cell.closest('[data-testid="airfare-scroll"]')!);
      await waitFor(() => expect(rect(cell).left >= strip().left - 1 && rect(cell).right <= strip().right + 1).toBe(true));
      await expect(Math.abs(rect(id("airfare-section")).height - before)).toBeLessThanOrEqual(0.5);
    }
  },
};
// 640 미만은 판 대신 바텀 시트 (작업 0511) — 닫기 세 가지 · 고르기는 fold.stories 가 270 에서 확인
export const MorePanePhone: Story = {
  name: "390 · 도시 더보기 시트 · 키보드 · 아래 안 밀림",
  ...custom(390),
  play: async () => {
    await ready();
    id("airfare-section").scrollIntoView();
    const more = () => id("airfare-more");
    const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]');
    await waitFor(() => expect(more()).toBeVisible());
    const where = () => [rect(id("airfare-pass")).top + window.scrollY, rect(id("airfare-section")).height].map(round);
    const before = where();
    await expect(more()).toHaveAttribute("aria-haspopup", "dialog");
    await expect(more()).toHaveAttribute("aria-expanded", "false");
    more().focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(dialog()).toBeVisible());
    await expect(more()).toHaveAttribute("aria-expanded", "true");
    await waitFor(() => expect(Math.abs(rect(dialog()!).bottom - window.innerHeight)).toBeLessThanOrEqual(1));
    await waitFor(() => expect(dialog()!.contains(document.activeElement)).toBe(true));
    await userEvent.tab();
    await expect((document.activeElement as HTMLElement).dataset.testid).toBe("airfare-pane-chip");
    await expect(getComputedStyle(document.activeElement!).outlineStyle).not.toBe("none");
    await expect(where()).toEqual(before);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(dialog()).toBeNull());
    await waitFor(() => expect(more()).toHaveFocus());
    await userEvent.keyboard(" ");
    await waitFor(() => expect(dialog()).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(dialog()).toBeNull());
    await expect(where()).toEqual(before);
  },
};
export const NamesPhone: Story = { ...Names, name: "휴대폰 · 낭독 이름 · 구역 순서", ...pixel };

// 아래는 e2e flights-chips · airfare-calendar · pages 에서 옮김 (작업 0510)
const chipRowProblems = () => {
  const els = [...document.querySelectorAll<HTMLElement>('[data-testid="airfare-chip"], [data-testid="airfare-more"]')].filter((e) => e.checkVisibility());
  const bad: string[] = [];
  if (els.length === 0) bad.push("칩 없음");
  if (new Set(els.map((e) => Math.round((rect(e).top + rect(e).height / 2) / 4))).size > 1) bad.push("여러 줄");
  const section = rect(id("airfare-section").querySelector(".max-w-page")!);
  for (const e of els) {
    const r = rect(e);
    if (r.left < section.left - 1 || r.right > section.right + 1) bad.push(`${text(e)} 영역 밖`);
    for (let a = e.parentElement; a; a = a.parentElement) {
      if (getComputedStyle(a).overflowX === "visible") continue;
      if (r.left < rect(a).left - 1 || r.right > rect(a).right + 1) bad.push(`${text(e)} 잘림`);
      break;
    }
    if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0) bad.push(`${text(e)} 글 넘침`);
  }
  if (overflowX() > 0) bad.push(`페이지 가로 넘침 ${overflowX()}`);
  return bad;
};
const wideFont = (width: number): Story => ({
  name: `넓은 글꼴 ${width} — 도시 칩 한 줄 · 잘림 없음`,
  ...custom(width),
  play: async () => {
    await ready();
    const style = document.head.appendChild(document.createElement("style"));
    style.textContent = `*{font-family:"Arial Black","Verdana",sans-serif !important;letter-spacing:0.02em !important}`;
    try {
      await waitFor(() => expect(chipRowProblems()).toEqual([]));
    } finally {
      style.remove();
    }
  },
});
export const ChipsWide270: Story = wideFont(270);
export const ChipsWide390: Story = wideFont(390);
export const ChipsWide820: Story = wideFont(820);
export const ChipsWide1440: Story = wideFont(1440);

export const WithData: Story = {
  name: "자료 있음 — 큰 문장 · 그래프 · 범례 · 칩 · 탑승권 · 날짜 띠",
  play: async () => {
    await ready();
    await expect(id("flights-hero")).not.toHaveTextContent("준비 중");
    await expect(id("travel-graph")).toBeVisible();
    await expect(id("travel-legend")).toHaveTextContent("국제항공료");
    await expect(all("airfare-empty")).toHaveLength(0);
    await expect(all("airfare-chip").length).toBeGreaterThan(0);
    await expect(id("airfare-pass")).toBeVisible();
    await expect(all("airfare-day").length).toBeGreaterThan(0);
  },
};
const noAirfare: Story["play"] = async () => {
  await ready();
  await expect(id("airfare-empty")).toHaveTextContent("아직 받지 못했습니다");
  for (const name of ["airfare-chip", "airfare-day", "airfare-pass"]) await expect(all(name)).toHaveLength(0);
  await expect(id("airfare-section").textContent).not.toMatch(/\d[\d,]*원/);
};
export const NoAirfare: Story = { name: "항공권 자료 없음 — 안내만 · 칩 · 날짜 띠 · 숫자 없음", render: () => <FlightsPage travel={travel} fxMonthly={fxMonthly} airfare={null} />, play: noAirfare };
export const NoAirfarePhone: Story = { ...NoAirfare, name: "390 · 항공권 자료 없음 — 안내만 · 숫자 없음", ...custom(390) };
export const NoIndex: Story = {
  name: "지수 없음 — '준비 중' · 그래프 · 작년 대비 카드 없음",
  render: () => <FlightsPage travel={travel.map((t) => ({ ...t, points: null }))} fxMonthly={fxMonthly} airfare={airfare} />,
  play: async () => {
    await ready();
    await expect(id("flights-hero")).toHaveTextContent("준비 중");
    for (const name of ["travel-graph", "yoy-cards", "flights-ticket", "window-section"]) await expect(all(name)).toHaveLength(0);
  },
};

// 스토리 안에서 화면 폭을 바꿀 수 없어, 휴대폰 조건(matchMedia)만 가짜로 바꿔 change 를 알림 (작업 0511)
const phoneQuery = Object.assign(new EventTarget(), { matches: false });
export const MorePaneNarrowed: Story = {
  name: "도시 더보기 판 연 채 좁히면 닫힘 · 다시 넓혀도 안 열림",
  ...custom(1440),
  beforeEach: () => {
    const real = window.matchMedia;
    phoneQuery.matches = false;
    window.matchMedia = ((query: string) => (query === "(max-width: 639.98px)" ? phoneQuery : real.call(window, query))) as typeof window.matchMedia;
    return () => {
      window.matchMedia = real;
    };
  },
  play: async () => {
    await ready();
    id("airfare-section").scrollIntoView();
    const more = () => id("airfare-more");
    const panel = () => document.querySelector<HTMLElement>('[data-testid="airfare-pane"]');
    const resize = (phone: boolean) => {
      phoneQuery.matches = phone;
      phoneQuery.dispatchEvent(new Event("change"));
    };
    const shut = async () => {
      await waitFor(() => expect(more()).toHaveAttribute("aria-expanded", "false"));
      await expect(panel()?.checkVisibility() ?? false).toBe(false);
      await expect(document.querySelector('[role="dialog"]')).toBeNull();
    };
    await waitFor(() => expect(more()).toBeVisible());
    await userEvent.click(more());
    await waitFor(() => expect(panel()).toBeVisible());
    resize(true);
    await waitFor(() => expect(more()).toHaveAttribute("aria-haspopup", "dialog"));
    await shut();
    await waitFor(() => expect(more()).toHaveFocus());
    resize(false);
    await waitFor(() => expect(more()).not.toHaveAttribute("aria-haspopup"));
    await shut();
    await userEvent.click(more());
    await waitFor(() => expect(panel()).toBeVisible());
  },
};

// 640 미만: 겹친 그래프 대신 지표 목록 (작업 0516 · #698 · 기준 360 → 640 작업 0522)
const rows = () => all("metric-row");
const shown = (name: string) => document.querySelector(`[data-testid="${name}"]`)?.checkVisibility() ?? false;
/** 넓은 글꼴 — 글자 폭이 큰 기기에서도 넘치지 않는지 */
function widerText() {
  const style = document.head.appendChild(Object.assign(document.createElement("style"), { textContent: '*{font-family:"Arial Black","Verdana",sans-serif !important;letter-spacing:0.02em !important}' }));
  return () => style.remove();
}
async function listFits() {
  await ready();
  // 휴대폰은 그래프 카드가 접혀 있어 "작년과 비교" 시트 안의 목록을 봄 (작업 0642)
  await expect(id("flights-back")).not.toBeVisible();
  const sheet = await openMore("yoy");
  const list = byId(sheet, "metric-list");
  await expect(list).toBeVisible();
  await expect(shown("travel-graph")).toBe(false);
  await expect(shown("yoy-cards")).toBe(false);
  // 숨긴 쪽은 display none 이라 낭독 · 초점 순서에서 빠짐
  const gone = (el: HTMLElement) => {
    for (let e: HTMLElement | null = el; e; e = e.parentElement) if (getComputedStyle(e).display === "none") return true;
    return false;
  };
  for (const name of ["travel-graph", "yoy-cards"]) await expect(gone(id(name))).toBe(true);
  await expect(rows().filter((r) => sheet.contains(r))).toHaveLength(3);
  await waitFor(() => expect(spill(sheet)).toEqual([]));
  // 줄을 꺾지 않는 글은 상자는 안에 있어도 글자가 넘칠 수 있음
  const clipped = [...sheet.querySelectorAll<HTMLElement>("h2, p, li, div")].filter((e) => e.checkVisibility() && e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 1).map(text);
  await expect(clipped).toEqual([]);
  await expect(overflowX()).toBeLessThanOrEqual(0);
}
/** 시트 안의 지표 줄 */
const sheetRows = () => rows().filter((r) => r.closest('[data-testid="more-yoy"]'));
const list: Story["play"] = async () => {
  await listFits();
  const [air, tour, fx] = sheetRows();
  // 고정 자료의 마지막 달(2026-11) 값과 작년 같은 달 대비
  for (const [row, texts] of [[air, ["국제항공료", "11월", "123.4", "▲ 작년보다 +3.0%"]], [tour, ["해외단체여행비", "115.4", "▲ 작년보다 +3.2%"]], [fx, ["원/달러", "11월 평균", "1,490원", "최근 2년 흐름"]]] as const)
    for (const t of texts) await expect(row).toHaveTextContent(t);
  await expect(text(fx)).not.toContain("작년");
  await expect(text(id("metric-list"))).not.toMatch(/최고|최저(?!가)/);
  // 작은 선은 꾸밈 그림 — 낭독에서 뺌
  for (const row of sheetRows()) await expect(row.querySelector("svg")!.closest('[aria-hidden="true"]')).not.toBeNull();
  // 숫자판은 넓은 화면 숫자판의 첫 달 하나 · 판 전체를 한 문장으로 읽음 (시트 안)
  const first = byId(id("yoy-cards"), "cheap-board").querySelector("[aria-label]")!.getAttribute("aria-label")!.match(/\d+월/)![0];
  const board = id("metric-cheap-board").querySelector("[aria-label]")!.getAttribute("aria-label")!;
  await expect(board.match(/\d+월/g)).toEqual([first]);
};
export const List270: Story = { name: "270 · 지표 목록 · 넘침 없음", globals: at(270), play: list };
export const List320: Story = { name: "320 · 지표 목록 · 넘침 없음", ...custom(320), play: list };
export const List359: Story = { name: "359 · 지표 목록 · 넘침 없음", ...custom(359), play: list };
export const List390: Story = { name: "390 · 지표 목록 · 넘침 없음", globals: at(390), play: list };
export const List440: Story = { name: "440 · 지표 목록 · 넘침 없음", ...custom(440), play: list };
export const List600: Story = { name: "600 · 지표 목록 · 넘침 없음", ...custom(600), play: list };
export const List639: Story = { name: "639 · 지표 목록만 · 그래프 · 오른쪽 칸 없음", ...custom(639), play: list };
export const ListWideFont440: Story = { name: "440 넓은 글꼴 · 목록 넘침 없음 · 이름 한 줄", ...custom(440), beforeEach: widerText, play: listFits };
// 폭 나누기는 CSS 만 — 처음 그린 뒤 아래 요소가 움직이지 않음 (작업 0522)
export const ListStable: Story = {
  name: "390 · 시트 목록 · 그린 뒤 높이 · 위치 같음",
  globals: at(390),
  play: async () => {
    await listFits();
    const where = () => [rect(byId(id("more-yoy"), "metric-list")).top, rect(byId(id("more-yoy"), "metric-list")).height].map(round);
    await finishAnimations();
    const before = where();
    await frames(30);
    await expect(where()).toEqual(before);
  },
};
export const ListWideFont: Story = { name: "270 넓은 글꼴 · 목록 넘침 없음 · 이름 한 줄", globals: at(270), beforeEach: widerText, play: listFits };
// 카드 폭만 바꾸므로 제목 크기는 화면 폭 기준(360 미만 보정)이 그대로 — 화면 폭 구간마다 따로 비교
const sameHeight = (screens: number[]): Story["play"] => async () => {
  await listFits();
  const card = byId(id("more-yoy"), "metric-list");
  // 화면 폭이 screen 일 때의 목록 폭 (좌우 여백 16px 로 가정 · 높이만 비교)
  const heights: number[] = [];
  for (const screen of screens) {
    card.style.width = `${screen - 32}px`;
    await waitFor(() => expect(round(card.offsetWidth)).toBe(screen - 32));
    for (const row of sheetRows()) await expect(lines(row.querySelector("p")!)).toBe(1);
    heights.push(card.offsetHeight);
  }
  card.style.width = "";
  await expect(heights).toEqual(heights.map(() => heights[0]));
};
export const ListHeight: Story = { name: "360 미만 · 폭이 바뀌어도 목록 카드 높이 같음", ...custom(359), play: sameHeight([270, 320, 359]) };
export const ListHeightPhone: Story = { name: "360 ~ 639 · 폭이 바뀌어도 목록 카드 높이 같음", ...custom(639), play: sameHeight([360, 390, 440, 600, 639]) };
async function graphKept() {
  await ready();
  await expect(shown("travel-graph")).toBe(true);
  await expect(shown("yoy-cards")).toBe(true);
  await expect(shown("metric-list")).toBe(false);
  await expect(overflowX()).toBeLessThanOrEqual(0);
}
export const Graph640: Story = { name: "640 · 그래프 · 오른쪽 칸 그대로 · 목록 없음", ...custom(640), play: graphKept };
export const Graph768: Story = { name: "768 · 그래프 · 오른쪽 칸 그대로 · 목록 없음", globals: at(768), play: graphKept };

// 작업 0615 — 고른 도시가 줄 맨 앞에 남음 (고정 자료 16곳 · 처음 순서의 첫 도시 NRT)
const rowCodes = () => all("airfare-chip").filter((e) => e.checkVisibility()).map((e) => e.dataset.airport!);
const rowChip = (code: string) => document.querySelector<HTMLElement>(`[data-testid="airfare-chip"][data-airport="${code}"]`)!;
const paneChip = (code: string) => document.querySelector<HTMLElement>(`[data-testid="airfare-pane-chip"][data-airport="${code}"]`)!;
const TOTAL = airfare.cities.length;
/** 고른 순서가 줄 앞에 · 그 뒤는 처음 순서 · 칸에서 빠진 도시는 판 · 개수가 맞고 줄은 한 줄 */
async function rowIs(picked: string[], initial: string[]) {
  await waitFor(async () => {
    const row = rowCodes();
    await expect(row.slice(0, picked.length)).toEqual(picked);
    const rest = initial.filter((c) => !picked.includes(c));
    await expect(row.slice(picked.length)).toEqual(rest.slice(0, row.length - picked.length));
    const inPane = all("airfare-pane-chip").map((e) => e.dataset.airport!);
    await expect([...row, ...inPane].sort()).toEqual(airfare.cities.map((c) => c.airport).sort());
    await expect(id("airfare-more")).toHaveTextContent(`도시 ${TOTAL - row.length}곳 더`);
    await expect(chipRowProblems()).toEqual([]);
  });
}

export const PickedOrder: Story = {
  name: "고른 도시가 맨 앞에 남음 · 초점 · 더보기 개수 · 높이 그대로",
  ...custom(1440),
  play: async () => {
    await ready();
    id("airfare-section").scrollIntoView();
    await waitFor(() => expect(id("airfare-more")).toBeVisible());
    await frames(3);
    const initial = rowCodes();
    await expect(initial.length).toBeGreaterThanOrEqual(3);
    const where = () => [rect(id("airfare-pass")).top + window.scrollY, rect(id("airfare-section")).height, rect(document.querySelector(".af-row-chips")!).height].map(round);
    const before = where();
    const fromPane = async (code: string) => {
      await userEvent.click(id("airfare-more"));
      await userEvent.click(paneChip(code));
      await expect(id("airfare-more")).toHaveFocus(); // 판에서 고르면 지금처럼 더보기 단추로
      await expect(id("airfare-to")).toHaveTextContent(code);
    };
    const fromRow = async (code: string) => {
      const chip = rowChip(code);
      await userEvent.click(chip);
      await waitFor(() => expect(rowCodes()[0]).toBe(code));
      await expect(rowChip(code)).toBe(chip);
      await expect(chip).toHaveFocus();
      await expect(chip).toHaveAttribute("aria-pressed", "true");
    };

    await fromPane("HAN");
    await rowIs(["HAN"], initial);
    await fromRow(initial[1]);
    await rowIs([initial[1], "HAN"], initial);
    await fromRow("HAN");
    await rowIs(["HAN", initial[1]], initial);
    await fromPane("DPS");
    await rowIs(["DPS", "HAN", initial[1]], initial);
    await expect(where()).toEqual(before);
  },
};

export const PickedOrderPhone: Story = {
  name: "390 · 시트에서 고른 도시가 맨 앞 · 초점은 더보기",
  ...custom(390),
  play: async () => {
    await ready();
    id("airfare-section").scrollIntoView();
    await waitFor(() => expect(id("airfare-more")).toBeVisible());
    await frames(3);
    const top = () => round(rect(id("airfare-pass")).top + window.scrollY);
    const before = top();
    await userEvent.click(id("airfare-more"));
    await waitFor(() => expect(paneChip("HAN")).toBeVisible());
    await userEvent.click(paneChip("HAN"));
    await waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeNull());
    await waitFor(() => expect(rowCodes()[0]).toBe("HAN"));
    await waitFor(() => expect(id("airfare-more")).toHaveFocus());
    await waitFor(() => expect(chipRowProblems()).toEqual([]));
    await expect(top()).toBe(before);
  },
};

export const ThisMonthOnPage: Story = {
  name: "여행 타이밍 화면이 한국 시간 이번 달을 넘김",
  play: async () => {
    await ready();
    const month = new Date(Date.now() + 9 * 3_600_000).getUTCMonth() + 1;
    const marked = all("window-month").filter((b) => b.querySelector(".wm-now")).map((b) => Number(b.dataset.month));
    await expect(marked).toEqual([month]);
  },
};

// 작업 0618 — 보는 중에 폭이 바뀜. 칸 높이는 640 이상 36 · 미만 30 · 스토리 안에서는 화면 폭 대신 칸 높이만 바꿈
const board = () => id("airfare-board");
function cellHeight(px: number) {
  const style = document.head.appendChild(document.createElement("style"));
  style.textContent = `.af-board .c{height:${px}px !important}.af-board .c .s>*,.af-board .c .g{height:${px}px !important;line-height:${px}px !important}`;
  return () => style.remove();
}
/** 칸마다 창 안에 보이는 글자를 이어 붙인 것 — 숫자가 칸에 어긋나 있으면 "?" */
const boardText = () =>
  [...board().querySelectorAll<HTMLElement>(".c")]
    .map((cell) => {
      const strip = cell.querySelector(".s");
      if (!strip) return text(cell);
      const c = rect(cell);
      const fit = [...strip.children].find((row) => Math.abs(rect(row).top - c.top) <= 1 && Math.abs(rect(row).height - c.height) <= 1);
      return fit ? text(fit) : "?";
    })
    .join("");
const boardWant = () => `${Number(board().dataset.final).toLocaleString("ko-KR")}원`;
const rolled = () => waitFor(() => expect(board().getAnimations({ subtree: true })).toHaveLength(0), { timeout: 6000 });
const otherDay = () => all("airfare-day").find((c) => c.dataset.price !== board().dataset.final)!;
async function calendarReady() {
  await ready();
  id("airfare-pass").scrollIntoView({ block: "center" });
  await frames(3);
  await waitFor(() => expect(board().querySelector(".c")).not.toBeNull());
  await rolled();
}
const boardResized = (from: number, to: number): Story["play"] => async () => {
  await calendarReady();
  await expect(Math.round(rect(board().querySelector(".c")!).height)).toBe(from);
  await expect(boardText()).toBe(boardWant());
  const back = cellHeight(to);
  try {
    // 스타일을 넣은 직후에는 아직 옛 높이일 수 있어, 높이가 바뀐 것을 먼저 확인
    await waitFor(() => expect(Math.round(rect(board().querySelector(".c")!).height)).toBe(to));
    await expect(boardText()).toBe(boardWant());
    // 바뀐 높이에서 다른 날을 골라도 맞음
    await userEvent.click(otherDay());
    await rolled();
    await expect(boardText()).toBe(boardWant());
  } finally {
    back();
  }
};
export const BoardShorter: Story = { name: "금액 — 멈춘 뒤 칸이 36 → 30 이 돼도 숫자가 칸에 맞음", play: boardResized(36, 30) };
export const BoardTaller: Story = { name: "390 · 금액 — 멈춘 뒤 칸이 30 → 36 이 돼도 숫자가 칸에 맞음", ...custom(390), play: boardResized(30, 36) };
export const BoardResizedWhileRolling: Story = {
  name: "금액 — 굴러가는 도중에 칸 높이가 바뀌어도 끝나면 맞음",
  beforeEach: fullMotion,
  play: async () => {
    await calendarReady();
    const before = boardWant();
    await userEvent.click(otherDay());
    await waitFor(() => expect(boardWant()).not.toBe(before));
    await expect(board().getAnimations({ subtree: true }).length).toBeGreaterThan(0);
    const back = cellHeight(30);
    try {
      await rolled();
      await expect(Math.round(rect(board().querySelector(".c")!).height)).toBe(30);
      await expect(boardText()).toBe(boardWant());
    } finally {
      back();
    }
  },
};

/** 도시 칩에 걸리는 움직임 — 걸리는 순간의 첫 지점(화면 자리)을 적어 둠 */
function watchMoves() {
  const moves: { el: Element; first: DOMRect }[] = [];
  const real = Element.prototype.animate;
  Element.prototype.animate = function (this: Element, ...args: Parameters<Element["animate"]>) {
    const motion = real.apply(this, args);
    if (this.matches('[data-testid="airfare-chip"]')) {
      motion.pause();
      motion.currentTime = 0;
      moves.push({ el: this, first: this.getBoundingClientRect() });
      motion.play();
    }
    return motion;
  };
  return { moves, stop: () => void (Element.prototype.animate = real) };
}
const cityGroup = () => document.querySelector<HTMLElement>(".af-cities")!;
const chipsStill = () => waitFor(() => expect(all("airfare-chip").flatMap((c) => c.getAnimations())).toHaveLength(0));
/** 둘째 칩을 골라 자리 이동이 켜진 상태(고른 도시 있음)로 만듦 */
async function chipPicked() {
  await ready();
  id("airfare-section").scrollIntoView();
  await waitFor(() => expect(id("airfare-more")).toBeVisible());
  await frames(3);
  const code = rowCodes()[1];
  await userEvent.click(rowChip(code));
  await waitFor(() => expect(rowCodes()[0]).toBe(code));
  await chipsStill();
}

export const ChipsResized: Story = {
  name: "칩 — 폭이 바뀌어 줄이 달라질 때는 움직임 없음",
  ...custom(1440),
  beforeEach: fullMotion,
  play: async () => {
    await chipPicked();
    const full = rowCodes().length;
    const watch = watchMoves();
    try {
      Object.assign(cityGroup().style, { left: "60px", width: "360px" });
      await waitFor(() => expect(rowCodes().length).toBeLessThan(full));
      await frames(3);
      await expect(watch.moves).toHaveLength(0);
      Object.assign(cityGroup().style, { left: "", width: "" });
      await waitFor(() => expect(rowCodes()).toHaveLength(full));
      await frames(3);
      await expect(watch.moves).toHaveLength(0);
    } finally {
      watch.stop();
      cityGroup().removeAttribute("style");
    }
  },
};

/** 누른 칩이 맨 앞으로 갈 때, 움직인 칩마다 첫 지점이 누르기 직전 자리 */
async function movesFromHere(code: string) {
  const before = new Map(all("airfare-chip").map((c) => [c as Element, rect(c)]));
  const watch = watchMoves();
  try {
    await userEvent.click(rowChip(code));
    await waitFor(() => expect(rowCodes()[0]).toBe(code));
    const moved = watch.moves.filter((m) => before.has(m.el));
    await expect(moved.length, "고를 때 자리 이동이 있음").toBeGreaterThanOrEqual(2);
    for (const { el, first } of moved) {
      await expect(Math.abs(first.left - before.get(el)!.left), `${text(el)} 출발 가로 자리`).toBeLessThanOrEqual(2);
      await expect(Math.abs(first.top - before.get(el)!.top), `${text(el)} 출발 세로 자리`).toBeLessThanOrEqual(2);
    }
  } finally {
    watch.stop();
  }
  await chipsStill();
}

export const ChipsPickAfterShift: Story = {
  name: "칩 — 자리만 바뀐 뒤 · 창 폭이 바뀐 뒤에 골라도 지금 자리에서 출발",
  ...custom(1440),
  beforeEach: fullMotion,
  play: async () => {
    await chipPicked();
    const width = Object.getOwnPropertyDescriptor(window, "innerWidth")!;
    try {
      // 줄은 그대로 · 자리만 옮김 (위쪽 내용 · 글꼴이 바뀐 경우)
      cityGroup().style.left = "60px";
      await movesFromHere(rowCodes()[2]);
      // 창 폭이 바뀐 뒤 (스토리에서는 창을 못 바꿔 innerWidth 만 바꾸고 resize 를 알림)
      Object.defineProperty(window, "innerWidth", { configurable: true, get: () => 1000 });
      cityGroup().style.left = "";
      window.dispatchEvent(new Event("resize"));
      await movesFromHere(rowCodes()[2]);
    } finally {
      Object.defineProperty(window, "innerWidth", width);
      cityGroup().removeAttribute("style");
    }
  },
};

// 작업 0620 — 맨 아래 자주 묻는 질문 (구조화 자료와 같은 함수의 글)
const pointsOf = (key: string) => travel.find((t) => t.key === key)?.points ?? null;
const faq: Story["play"] = async () => {
  await ready();
  await faqWorks("flights-faq", flightsFaq(pointsOf("air-fare"), pointsOf("package-tour")));
  await expect(rect(faqSection("flights-faq")!).top).toBeGreaterThanOrEqual(rect(id("airfare-section")).bottom - 1);
};
export const Faq: Story = { name: "자주 묻는 질문 — 셋 · 1280 앞 둘 펼침 · 키보드 · 맨 아래", globals: at(1280), play: faq };
export const Faq270: Story = { name: "270 · 자주 묻는 질문 — 모두 닫힘 · 넘침 없음", globals: at(270), play: faq };
export const FaqNoIndex: Story = {
  name: "지수 없음 — 질문 구역 없음",
  render: () => <FlightsPage travel={travel.map((t) => ({ ...t, points: null }))} fxMonthly={fxMonthly} airfare={airfare} />,
  play: async () => {
    await ready();
    await expect(faqSection("flights-faq")).toBeNull();
  },
};
