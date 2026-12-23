// 통화 검색 · 목록 표 · 화면 순서 — e2e currency-search · currency-table · a11y-name-match · a11y-first · pages 에서 옮김 (작업 0508)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { openMore } from "../_play/more";
import { byId, rect } from "../_play/page";
import { at, pixel } from "../_play/viewport";
import { CurrencyPage, onPath } from "./page";

const meta = { title: "운영/currencies/검색 · 목록", parameters: { layout: "fullscreen" }, globals: at(1280), beforeEach: onPath("/currencies"), render: () => <CurrencyPage code="USD" /> } satisfies Meta;
export default meta;

type Story = StoryObj;
type Play = NonNullable<Story["play"]>;

const search = (c: Element) => byId(c, "currency-search");
const input = (c: Element) => within(search(c)).getByRole("combobox") as HTMLInputElement;
const options = (c: Element) => within(search(c)).queryAllByRole("option");
const retype = async (c: Element, text: string) => {
  await userEvent.clear(input(c));
  if (text) await userEvent.type(input(c), text);
};

export const Search: Story = {
  name: "닫힌 속성 · 화살표 · Esc · 지우기",
  play: async ({ canvasElement: c }) => {
    const box = input(c);
    await expect(box).toHaveAttribute("aria-expanded", "false");
    await expect(box).toHaveAttribute("aria-autocomplete", "list");
    await expect(box).not.toHaveAttribute("aria-activedescendant");
    await expect(box).toHaveAccessibleName(/\S/);
    await expect(within(c).queryAllByRole("listbox")).toHaveLength(0);
    const target = () => {
      const id = box.getAttribute("aria-controls");
      const list = id ? document.getElementById(id) : null;
      return { id, role: list?.getAttribute("role") ?? null, shown: !!list && list.getClientRects().length > 0, options: list?.querySelectorAll('[role="option"]').length ?? 0 };
    };
    const first = target();
    await expect(first.id).toMatch(/\S/);
    await expect([first.role, first.shown, first.options]).toEqual(["listbox", false, 0]);

    // 화살표 위 · 아래
    await retype(c, "u");
    await waitFor(() => expect(options(c).length).toBeGreaterThan(1));
    await expect(options(c).length).toBeLessThanOrEqual(8);
    await userEvent.keyboard("{ArrowDown}");
    const one = box.getAttribute("aria-activedescendant")!;
    await userEvent.keyboard("{ArrowDown}");
    const two = box.getAttribute("aria-activedescendant")!;
    await expect(one && two && one !== two).toBeTruthy();
    await expect(document.getElementById(two)).toHaveAttribute("aria-selected", "true");
    await expect(document.getElementById(one)).not.toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{ArrowUp}");
    await expect(box).toHaveAttribute("aria-activedescendant", one);

    // Esc 로 닫힘 · 지우면 닫힘 · aria-controls 는 늘 같은 listbox
    await retype(c, "도쿄");
    await waitFor(() => expect(box).toHaveAttribute("aria-expanded", "true"));
    const opened = target();
    await expect([opened.id, opened.role, opened.shown]).toEqual([first.id, "listbox", true]);
    await expect(opened.options).toBeGreaterThan(0);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(box).toHaveAttribute("aria-expanded", "false"));
    await expect(within(c).queryAllByRole("listbox")).toHaveLength(0);
    await expect(box).not.toHaveAttribute("aria-activedescendant");
    await expect(target()).toEqual(first);
    await retype(c, "zzzz없는통화");
    await expect(box).toHaveAttribute("aria-expanded", "false");
    await expect(target()).toEqual(first);
    await retype(c, "엔");
    await waitFor(() => expect(box).toHaveAttribute("aria-expanded", "true"));
    await retype(c, "");
    await expect(box).toHaveAttribute("aria-expanded", "false");
    await expect(options(c)).toHaveLength(0);
  },
};

const rows = (c: Element) => [...byId(c, "currency-list").querySelectorAll<HTMLElement>('li[data-testid="currency-row"]')];
export const Table: Story = {
  name: "목록 표 · 낭독 이름 · 두 단",
  play: async ({ canvasElement: c }) => {
    const list = byId(c, "currency-list");
    await expect(list.textContent).toContain("둘러보기");
    await expect(list.querySelectorAll('[data-testid="currency-col"]')).toHaveLength(2);
    await expect(rows(c).length).toBeGreaterThan(3);
    let numeric = 0;
    for (const row of rows(c)) {
      const text = (id: string) => byId(row, id).innerText.trim();
      const link = row.querySelector("a")!;
      const name = text("currency-name").split(/\s/)[0];
      const rate = text("currency-rate").replace(/\s+/g, "").replace("원", "");
      const drop = text("currency-drop");
      const escape = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      await expect(link).toHaveAccessibleName(new RegExp(escape(name)));
      await expect(link).toHaveAccessibleName(new RegExp(escape(rate)));
      if (/^[−0]/.test(drop) || drop === "최고") {
        await expect(link).toHaveAccessibleName(new RegExp(escape(drop)));
        numeric++;
      }
      await expect(parseFloat(getComputedStyle(link).borderTopWidth)).toBeLessThan(1);
    }
    await expect(numeric).toBeGreaterThan(0);
    // 시안의 이름: 이름 · 코드 · 환율 · 내린 폭 · '90일 최고 대비'
    await expect(within(list).getByRole("link", { name: /^미국 달러.*USD.*원.*90일 최고/ })).toBeVisible();
  },
};
export const TableNarrow: Story = {
  name: "목록 줄 이름 · 375 는 코드 없음",
  globals: at(375),
  play: async ({ canvasElement: c }) => {
    await waitFor(() => expect(byId(c, "more-section")).toBeVisible());
    const sheet = await openMore("browse"); // 작업 0643: 휴대폰은 표가 "더 보기" 시트 안
    const name = within((sheet.querySelector<HTMLElement>('nav[aria-label="통화 목록"]')!)).getByRole("link", { name: /^캐나다 달러/ });
    await expect(name).not.toHaveAccessibleName(/CAD/);
    await expect(name).toHaveAccessibleName(/원.*90일 최고/);
    await expect((sheet.querySelector<HTMLElement>('nav[aria-label="통화 목록"]')!).querySelectorAll('a[href^="/currencies/"]')).toHaveLength(25);
  },
};

// 위쪽 검색 · 칩 → 상세 · 칩 줄은 nav 안 · 문서 순서 검색 → 칩 → main
const order: Play = async ({ canvasElement: c }) => {
  const [find, jump, main] = [search(c), byId(c, "currency-jump"), byId(c, "currency-detail")];
  await expect(jump.tagName).toBe("NAV");
  await expect(main.tagName).toBe("MAIN");
  const after = (a: Element, b: Element) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
  await expect(after(find, jump)).toBe(true);
  await expect(after(jump, main)).toBe(true);
  await expect(rect(jump).top).toBeLessThan(rect(main).top);
  await expect(rect(find).top).toBeLessThan(rect(main).top);
  await expect(c.querySelectorAll('[data-testid="currency-list"]')).toHaveLength(1); // 상세에도 표 하나 (작업 0540)
};
export const Order: Story = { name: "검색 · 칩 → 상세 순서", beforeEach: onPath("/currencies/USD"), render: () => <CurrencyPage code="USD" />, play: order };
export const OrderPhone: Story = { ...Order, name: "검색 · 칩 → 상세 순서 · 휴대폰", ...pixel };
export const SearchPhone: Story = { ...Search, name: "휴대폰 · 검색 · 목록 · 닫힌 속성 · 화살표 · Esc · 지우기", ...pixel };
export const OrderList: Story = {
  name: "목록 · 검색 · 칩 → 본문 순서",
  beforeEach: onPath("/currencies"),
  render: () => <CurrencyPage code="USD" />,
  play: async ({ canvasElement: c }) => {
    const [find, jump, main] = [search(c), byId(c, "currency-jump"), c.querySelector("main")!];
    await expect(jump.tagName).toBe("NAV");
    const after = (a: Element, b: Element) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    await expect(after(find, jump)).toBe(true);
    await expect(after(jump, main)).toBe(true);
    await expect(rect(jump).top).toBeLessThan(rect(main).top);
  },
};
