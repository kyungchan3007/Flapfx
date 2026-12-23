// 물가 노선 · 탭 · 세 칸 목록 — e2e prices-route · prices-route-mobile · route-tabs · pages 에서 옮김 (작업 0508)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { colorIn } from "../_play/color";
import { byId, overflowX, rect } from "../_play/page";
import { at, pixel } from "../_play/viewport";
import { Prices, onPrices } from "./page";

const meta = {
  title: "운영/prices/노선 · 목록",
  parameters: { layout: "fullscreen" },
  globals: at(1280),
  beforeEach: onPrices("/prices"),
  render: () => <Prices />,
} satisfies Meta;
export default meta;

type Story = StoryObj;

const doc = () => document.body;
const id = (name: string) => byId(doc(), name);
const all = (name: string) => [...document.querySelectorAll<HTMLElement>(`[data-testid="${name}"]`)];
const ready = () => waitFor(() => expect(id("route-section")).toBeVisible());

const noPin = (gap: number, factor: number): Story["play"] => async () => {
  await ready();
  await expect(getComputedStyle(id("route-stage")).position).not.toBe("sticky");
  const extra = rect(id("route-tabs")).height + rect(id("route-note")).height + 24;
  await waitFor(() => expect(rect(id("route-section")).height).toBeLessThanOrEqual(window.innerHeight * factor + extra));
  const next = () => id("route-section").nextElementSibling as HTMLElement;
  await waitFor(() => expect(Math.abs(rect(next()).top - rect(id("route-section")).bottom - gap)).toBeLessThanOrEqual(1), { timeout: 8000 });
  await expect(Math.max(...[next(), ...next().querySelectorAll("*")].map((e) => parseFloat(getComputedStyle(e).borderTopWidth) || 0))).toBeGreaterThanOrEqual(2.5);
};
export const Layout: Story = { name: "고정 없음 · 아래 간격 96 · 굵은 선", play: noPin(96, 1) };
// 작업 0643: 휴대폰은 세 칸 목록이 접히고 노선 아래는 "더 보기" 까지 24px
export const LayoutPhone: Story = {
  name: "휴대폰 · 고정 없음 · 더 보기까지 24",
  ...pixel,
  play: async () => {
    await ready();
    await expect(getComputedStyle(id("route-stage")).position).not.toBe("sticky");
    await expect(id("price-bands")).not.toBeVisible();
    await waitFor(() => expect(Math.abs(rect(id("more-section")).top - rect(id("route-section")).bottom - 24)).toBeLessThanOrEqual(1), { timeout: 8000 });
  },
};

export const Ring: Story = {
  name: "정거장 카드 테두리 안 잘림",
  play: async () => {
    await ready();
    const card = id("route-card");
    card.scrollIntoView({ block: "center" });
    const measure = () => {
      const cr = rect(card);
      const cs = getComputedStyle(card);
      const spreads = (cs.boxShadow.match(/\)\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+(-?[\d.]+)px/g) ?? []).map((m) => Number(m.trim().split(/\s+/).pop()!.replace("px", "")));
      const ring = Math.max(0, ...spreads, parseFloat(cs.borderTopWidth), parseFloat(cs.borderBottomWidth));
      let worst = 0;
      for (let e = card.parentElement; e && e !== document.documentElement; e = e.parentElement) {
        const st = getComputedStyle(e);
        if (!/(hidden|clip|auto|scroll)/.test(st.overflowX + st.overflowY)) continue;
        const r = rect(e);
        worst = Math.max(worst, r.top - (cr.top - ring), cr.bottom + ring - r.bottom, r.left - (cr.left - ring), cr.right + ring - r.right);
      }
      return { ring, worst };
    };
    await waitFor(() => expect(measure().worst).toBeLessThanOrEqual(0.01), { timeout: 8000 });
    await expect(measure().ring).toBeGreaterThanOrEqual(1);
  },
};

const tab = (key: string) => document.querySelector<HTMLElement>(`[data-testid="route-tab"][data-tab="${key}"]`)!;
const koreaAt = () => (rect(id("route-kr-tag")).left + rect(id("route-kr-tag")).width / 2 - rect(id("route-ruler")).left) / rect(id("route-ruler")).width;
const settled = async () => {
  let last = Number.NaN;
  await waitFor(() => {
    const now = koreaAt();
    const same = Math.abs(now - last) < 0.002;
    last = now;
    return expect(same).toBe(true);
  }, { interval: 200, timeout: 5000 });
  return koreaAt();
};

export const Tabs: Story = {
  name: "탭 줄 이름 · 순서 · 자 범위",
  play: async () => {
    await ready();
    await expect(id("route-tabs")).toHaveAttribute("role", "tablist");
    await expect(id("route-tabs")).toHaveAttribute("aria-label", "노선 고르기");
    const tabs = all("route-tab");
    await expect(tabs.map((t) => t.dataset.tab)).toEqual(["spread", "popular", "sea", "eu"]);
    await expect(tabs.map((t) => (t.textContent ?? "").replace(/\s+/g, " ").trim())).toEqual(["차이 큰 곳", "인기", "동남아", "유럽"]);
    await expect(tabs.map((t) => t.getAttribute("aria-selected"))).toEqual(["true", "false", "false", "false"]);
    for (const t of tabs) await expect(t).toHaveAttribute("role", "tab");
    await expect(id("route-note")).toHaveTextContent("구간마다 물가 낮은 두 나라 + 한국");

    const base = await settled();
    await userEvent.click(tab("eu"));
    await expect(tab("eu")).toHaveAttribute("aria-selected", "true");
    const eu = await settled();
    await userEvent.click(tab("sea"));
    await expect(tab("sea")).toHaveAttribute("aria-selected", "true");
    const sea = await settled();
    await expect(eu).toBeLessThan(0.25);
    await expect(sea).toBeGreaterThan(0.5);
    await expect(base).toBeGreaterThan(eu + 0.3);
    const r = rect(id("route-ruler"));
    for (const pin of all("route-pin")) {
      const x = rect(pin).left + rect(pin).width / 2;
      await expect(x).toBeGreaterThanOrEqual(r.left - 1);
      await expect(x).toBeLessThanOrEqual(r.right + 1);
    }
  },
};

export const Vertical: Story = {
  name: "390 세로 노선 · 줄 · 키보드 · 44",
  globals: at(390),
  play: async () => {
    await ready();
    id("route-list").scrollIntoView();
    const rows = all("route-row");
    await expect(rows.length).toBeGreaterThanOrEqual(3);
    for (const row of rows) {
      await expect(rect(row).left).toBeGreaterThanOrEqual(-1);
      await expect(rect(row).right).toBeLessThanOrEqual(window.innerWidth + 1);
      await expect((row.textContent ?? "").trim().length).toBeGreaterThan(2);
      await expect(rect(row).height).toBeGreaterThanOrEqual(44);
      await expect(rect(row).width / rect(row.parentElement!).width).toBeGreaterThan(0.98);
    }
    await expect(id("route-list").scrollWidth).toBeLessThanOrEqual(id("route-list").clientWidth + 1);
    await expect(overflowX()).toBeLessThanOrEqual(0);
    const values = rows.map((r) => Number(r.dataset.value));
    await expect(values).toEqual([...values].sort((a, b) => a - b));
    await expect(rows.filter((r) => r.dataset.country === "KR").map((r) => Number(r.dataset.value))).toEqual([100]);
    await expect(all("route-row-item")).toHaveLength(rows.length);

    const second = rows[1];
    await expect(second.tagName).toBe("BUTTON");
    const target = () => document.getElementById(second.getAttribute("aria-controls")!)!;
    await expect(second.getAttribute("aria-controls")).toBeTruthy();
    second.focus();
    await userEvent.keyboard("{Enter}");
    await expect(second).toHaveAttribute("aria-expanded", "true");
    await waitFor(() => expect(target()).toBeVisible());
    await userEvent.keyboard(" ");
    await expect(second).toHaveAttribute("aria-expanded", "false");
    await waitFor(() => expect(target()).not.toBeVisible());
  },
};

const bands = () => within(id("price-bands"));
const openButton = () => bands().getByRole("button", { name: /나라 더 보기/ });
const foldButton = () => bands().getByRole("button", { name: "나라 접기" });

export const Fold: Story = {
  name: "나라 더 보기 · 접기 모양 · 자리",
  play: async () => {
    await ready();
    const more = openButton();
    await expect(getComputedStyle(more).borderTopWidth).toBe("0px");
    await expect(parseFloat(getComputedStyle(more).borderBottomWidth)).toBeGreaterThanOrEqual(2);
    await expect(getComputedStyle(more).backgroundColor).toBe(colorIn(doc(), "transparent"));
    await userEvent.tab();
    more.focus();
    await expect(getComputedStyle(more).outlineStyle).not.toBe("none");
    await userEvent.click(more);
    const fold = await waitFor(foldButton);
    // 같은 단추의 모양만 바뀜 — "움직임 줄이기" CSS 의 0.01ms 전환이 끝난 다음 프레임부터 새 값 (작업 0514)
    await waitFor(() => expect(parseFloat(getComputedStyle(fold).borderTopWidth)).toBeGreaterThanOrEqual(2));
    await expect(rect(fold).height).toBeGreaterThanOrEqual(44);
    await expect(parseFloat(getComputedStyle(fold).borderTopLeftRadius)).toBeGreaterThanOrEqual(20);
    fold.focus();
    await expect(getComputedStyle(fold).outlineStyle).not.toBe("none");
    fold.scrollIntoView({ block: "center" });
    await expect(rect(fold).bottom).toBeLessThanOrEqual(window.innerHeight);
    await expect(rect(fold).top).toBeGreaterThanOrEqual(0);
    await waitFor(() => expect(rect(fold).top).toBeGreaterThanOrEqual(Math.max(...[...id("price-bands").querySelectorAll("li")].map((li) => rect(li).bottom)) - 1));
    await expect(Math.abs(rect(fold).left - rect(id("price-bands")).left)).toBeLessThanOrEqual(2);
  },
};
