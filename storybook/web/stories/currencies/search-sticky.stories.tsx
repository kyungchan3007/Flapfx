// 붙는 검색창 — e2e currency-search-sticky 에서 옮김 (작업 0508)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { frames } from "../../../ui/stories/_play/clock";
import { colorIn, contrast } from "../_play/color";
import { byId, rect } from "../_play/page";
import { at, custom, pixel } from "../_play/viewport";
import { CurrencyPage, onPath } from "./page";

const meta = { title: "운영/currencies/붙는 검색", parameters: { layout: "fullscreen" }, globals: at(1280), beforeEach: onPath("/currencies/JPY"), render: () => <CurrencyPage code="JPY" /> } satisfies Meta;
export default meta;

type Story = StoryObj;
type Play = NonNullable<Story["play"]>;

const bar = (c: Element) => byId(c, "currency-search-bar");
const scrollTo = async (y: number) => {
  window.scrollTo(0, y);
  await frames(4);
};
/** 메뉴 띠 높이(px) — --hav-nav-h 를 실제 길이로 */
const navHeight = () => {
  const probe = document.body.appendChild(document.createElement("i"));
  probe.style.cssText = "position:absolute;visibility:hidden;height:var(--hav-nav-h)";
  const h = probe.getBoundingClientRect().height;
  probe.remove();
  return h;
};
const ready = async (c: Element) => {
  await document.fonts.ready;
  await waitFor(() => expect(byId(c, "currency-search")).toBeVisible());
  await frames(4);
  await expect(document.documentElement.scrollHeight - window.innerHeight).toBeGreaterThanOrEqual(700);
};
const style = (c: Element) => {
  const s = getComputedStyle(bar(c));
  return { bg: s.backgroundColor, line: parseFloat(s.borderBottomWidth), shadow: s.boxShadow };
};
const positions = (c: Element) => {
  const y = window.scrollY;
  const find = rect(byId(c, "currency-search"));
  return [rect(byId(c, "currency-detail")).top + y, rect(byId(c, "currency-chips")).height, find.height, find.width, document.documentElement.scrollHeight];
};

// 붙음 · data-stuck · 바탕과 그림자 · 칩 줄은 안 붙음 · 아래 자리 그대로 · 대비
const sticky: Play = async ({ canvasElement: c }) => {
  await ready(c);
  await expect(bar(c)).toHaveAttribute("data-stuck", "false");
  await expect(getComputedStyle(bar(c)).position).toBe("sticky");
  await expect(style(c).shadow).toBe("none");
  const before = positions(c);
  const search0 = rect(byId(c, "currency-search"));
  const nav = navHeight();
  const max = document.documentElement.scrollHeight - window.innerHeight;
  for (const y of [500, Math.min(max, 1200), 700]) {
    await scrollTo(y);
    await expect(Math.abs(rect(bar(c)).top - nav)).toBeLessThanOrEqual(1.5);
    await expect(bar(c)).toHaveAttribute("data-stuck", "true");
    const i = rect(byId(c, "currency-search").querySelector("input")!);
    await expect(document.elementFromPoint(i.left + i.width / 2, i.top + i.height / 2)?.closest('[data-testid="currency-search"]')).toBeTruthy();
  }
  await waitFor(() => expect(style(c).shadow).not.toBe("none"));
  await expect(style(c).line).toBeGreaterThan(0);
  const alpha = Number(style(c).bg.match(/rgba\([^)]*,\s*([\d.]+)\)/)?.[1] ?? 1);
  await expect(alpha).toBeGreaterThanOrEqual(0.95);
  // 칩 줄은 올라감
  await expect(rect(byId(c, "currency-chips")).bottom).toBeLessThanOrEqual(nav + 1);
  await expect(getComputedStyle(byId(c, "currency-chips")).position).not.toMatch(/sticky|fixed/);
  // 붙어도 아래 요소 자리 · 크기 그대로
  for (const [i, v] of positions(c).entries()) await expect(Math.abs(v - before[i])).toBeLessThanOrEqual(1);
  if (window.innerWidth >= 1024) {
    const now = rect(byId(c, "currency-search"));
    await expect([Math.round(search0.width), Math.round(now.width)]).toEqual([320, 320]);
    await expect(Math.abs(now.left - search0.left)).toBeLessThanOrEqual(1);
  }
  const input = byId(c, "currency-search").querySelector("input")!;
  await expect(contrast(getComputedStyle(input).color, colorIn(bar(c), "var(--hav-surface)"))).toBeGreaterThanOrEqual(4.5);
  await scrollTo(0);
  await expect(bar(c)).toHaveAttribute("data-stuck", "false");
};
export const Detail: Story = { name: "통화 상세에서 붙음", play: sticky };
export const DetailPhone: Story = { name: "통화 상세에서 붙음 · 휴대폰", ...pixel, play: sticky };
export const List: Story = { name: "목록에서 붙음", beforeEach: onPath("/currencies"), render: () => <CurrencyPage code="USD" list />, play: sticky };
export const ListPhone: Story = { ...List, name: "목록에서 붙음 · 휴대폰", ...pixel };

const dropdown: Play = async ({ canvasElement: c }) => {
  await ready(c);
  await scrollTo(700);
  const input = within(byId(c, "currency-search")).getByRole("combobox");
  await userEvent.type(input, "달", { skipClick: false });
  await waitFor(() => expect(within(byId(c, "currency-search")).getByRole("listbox")).toBeVisible());
  const s = rect(input);
  const l = rect(within(byId(c, "currency-search")).getByRole("listbox"));
  await expect(l.top).toBeGreaterThanOrEqual(s.bottom - 0.5);
  await expect(l.bottom).toBeLessThanOrEqual(window.innerHeight + 0.5);
  await expect(l.left).toBeGreaterThanOrEqual(-0.5);
  await expect(l.right).toBeLessThanOrEqual(window.innerWidth + 0.5);
};
export const Dropdown: Story = { name: "붙은 뒤 목록은 바로 아래", play: dropdown };
export const DropdownPhone: Story = { name: "붙은 뒤 목록 · 휴대폰", ...pixel, play: dropdown };

// 검색칸 왼쪽 · 칩 줄 오른쪽 같은 줄 (1024) · 검색 영역 이름
export const Row1024: Story = {
  name: "1024 · 검색과 칩 한 줄 · 영역 이름",
  ...custom(1024),
  play: async ({ canvasElement: c }) => {
    await ready(c);
    const s = rect(byId(c, "currency-search"));
    const list = rect(byId(c, "currency-chips").querySelector("ul")!);
    const first = rect(byId(c, "chip"));
    await expect(Math.abs(s.top + s.height / 2 - (first.top + first.height / 2))).toBeLessThanOrEqual(8);
    await expect(first.left).toBeGreaterThanOrEqual(s.right - 0.5);
    await expect(s.left < list.right && list.left < s.right && s.top < list.bottom && list.top < s.bottom).toBe(false);
    await expect(Math.round(s.width)).toBe(320);
    await expect(Math.max(s.bottom, first.bottom)).toBeLessThanOrEqual(rect(byId(c, "currency-detail")).top + 0.5);
    const after = (a: Element, b: Element) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    await expect(after(byId(c, "currency-search"), byId(c, "chip"))).toBe(true);
    await expect(after(byId(c, "chip"), c.querySelector("main#main")!)).toBe(true);
    const regions = within(c).getAllByRole("search");
    await expect(regions).toHaveLength(1);
    await expect(regions[0]).toHaveAccessibleName(/검색/);
    await expect(within(regions[0]).getAllByRole("combobox", { name: "통화 검색" })).toHaveLength(1);
    await expect(byId(c, "currency-search")).toHaveAttribute("role", "search");
  },
};
export const Row1440: Story = { ...Row1024, name: "1440 · 검색과 칩 한 줄 · 영역 이름", ...custom(1440) };

// 아래는 e2e currency-search-sticky 에서 옮김 (작업 0510)
export const NoMotion: Story = {
  name: "움직임 줄이기 — 붙을 때 전환 움직임 없음",
  play: async ({ canvasElement: c }) => {
    await ready(c);
    // vitest 는 움직임 줄이기로 돎 — 전체 규칙의 0.00001초까지 허용
    await expect(parseFloat(getComputedStyle(bar(c)).transitionDuration) || 0).toBeLessThanOrEqual(0.001);
  },
};
export const TabOrder: Story = {
  name: "키보드 순서 — 검색 입력 다음 Tab 은 칩 줄",
  play: async ({ canvasElement: c }) => {
    await ready(c);
    byId(c, "currency-search").querySelector("input")!.focus();
    await userEvent.tab();
    await expect(Boolean(document.activeElement?.closest('[data-testid="currency-chips"]'))).toBe(true);
  },
};
