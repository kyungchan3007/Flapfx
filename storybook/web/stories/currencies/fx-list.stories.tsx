// 작업 0629 (#908) — 통화 화면 휴대폰: 지표 카드 네 장 → 한 줄씩 목록 + 누르면 시트 (구현 전에는 FAIL 이 정상)
//   이름 · testid 는 sdd 로 고정: fx-list · fx-open(data-card) · fx-spark · fx-sheet(-close · -backdrop) · 접은 카드(fx-card)는 640 미만에서 display: none
import type { Meta, StoryObj } from "@storybook/react-vite";
import axe from "axe-core";
import { useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, userEvent, waitFor } from "storybook/test";
import { FxDrivers } from "@/features/currencies/fx-drivers/fx-drivers";
import { driverFact } from "@/features/currencies/fx-drivers/fx-row-view";
import { fxDriversView } from "@/features/currencies/fx-drivers/fx-drivers-view";
import { INPUT, NO_POINTS, RATES, TODAY } from "@/features/currencies/fx-drivers/fx-drivers.fixture";
import { finishAnimations } from "../../../ui/stories/_play/clock";
import { byId, lines, overflowX, rect, spill } from "../_play/page";
import { at, custom } from "../_play/viewport";

const TITLES = ["한미 금리 차이", "경상수지", "외국인 증권투자", "물가상승률"];
const IDS = ["rate-gap", "current-account", "foreign-portfolio", "inflation"];
const VIEWS = {
  full: fxDriversView(INPUT, RATES, TODAY),
  partial: fxDriversView({ ...INPUT, usRate: null, currentAccount: null }, RATES, TODAY),
  empty: fxDriversView(NO_POINTS, RATES, TODAY),
  failed: fxDriversView(null, RATES, TODAY),
};

function Switchable() {
  const [kind, setKind] = useState<keyof typeof VIEWS>("full");
  return (
    <div>
      {(Object.keys(VIEWS) as (keyof typeof VIEWS)[]).map((k) => (
        <button key={k} type="button" data-testid={`show-${k}`} onClick={() => setKind(k)}>
          {k}
        </button>
      ))}
      <FxDrivers view={VIEWS[kind]} />
      <p data-testid="below">아래 줄</p>
    </div>
  );
}

const meta = { title: "운영/currencies/지표 목록 · 시트(휴대폰)", parameters: { layout: "fullscreen" }, globals: at(390), render: () => <Switchable /> } satisfies Meta;
export default meta;
type Story = StoryObj;
type Play = NonNullable<Story["play"]>;

const list = () => byId(document.body, "fx-list");
const opens = () => [...list().querySelectorAll<HTMLElement>('[data-testid="fx-open"]')];
const cards = () => [...document.querySelectorAll<HTMLElement>('[data-testid="fx-card"]')];
const sheet = () => byId(document.body, "fx-sheet");
const maybeSheet = () => document.querySelector<HTMLElement>('[data-testid="fx-sheet"]');
const below = () => Math.round(rect(byId(document.body, "below")).top + window.scrollY);
/** 넓은 글꼴 — 글자 폭이 큰 기기에서도 넘치지 않는지 */
function widerFont() {
  const style = document.head.appendChild(Object.assign(document.createElement("style"), { textContent: '*{font-family:"Arial Black","Verdana",sans-serif !important;letter-spacing:0.02em !important}' }));
  return () => style.remove();
}

// ── 목록 모양 (폭별)
const rowsPlay = (width: number, wide = false): Play => async () => {
  const restore = wide ? widerFont() : null;
  try {
    await document.fonts.ready;
    await expect(list()).toBeVisible();
    await expect(opens().map((b) => b.dataset.card)).toEqual(IDS);
    for (const [i, b] of opens().entries()) {
      await expect(b.textContent).toContain(TITLES[i]);
      await expect(b.checkVisibility()).toBe(true);
      await expect(rect(b).height).toBeGreaterThanOrEqual(68 - 1); // 4.25rem
      await expect(b).toHaveAttribute("aria-haspopup", "dialog");
      await expect(b).toHaveAttribute("aria-expanded", "false");
    }
    // 카드 네 장은 접힘 — 화면에도 접근성 트리에도 없음
    await expect(cards()).toHaveLength(4);
    for (const c of cards()) await expect(getComputedStyle(c.closest(".fxd-cards") ?? c).display).toBe("none");
    // 네 줄 높이가 같음
    const heights = opens().map((b) => Math.round(rect(b).height));
    await expect(new Set(heights).size, `높이 ${heights}`).toBe(1);
    // 모든 글 한 줄 — 340 미만은 설명이 아랫줄이라 두 줄
    // 글마다 한 줄 (이름 · 설명 · 값 · 단위) — 340 미만은 설명이 아랫줄이라 버튼 전체로는 두 줄
    for (const [i, b] of opens().entries()) {
      const leaves = [...b.querySelectorAll<HTMLElement>("*")].filter((e) => e.checkVisibility() && rect(e).width > 1 && e.children.length === 0 && e.textContent?.trim());
      await expect(leaves.length, b.dataset.card).toBeGreaterThanOrEqual(3);
      for (const e of leaves) await expect(lines(e), `${b.dataset.card} '${e.textContent}'`).toBe(1);
      if (!wide && width < 340) {
        const name = leaves.find((e) => e.textContent?.trim() === TITLES[i])!;
        const fact = leaves.find((e) => e.textContent?.trim() === driverFact(VIEWS.full.cards[i]))!;
        await expect(name && fact, "이름 · 설명 글").toBeTruthy();
        await expect(rect(fact).top, "340 미만은 설명이 아랫줄").toBeGreaterThanOrEqual(rect(name).bottom - 1);
      }
    }
    // 작은 그래프 — 380 미만은 숨김 · 그 외는 네 줄이 같은 세로줄
    const sparks = opens().map((b) => b.querySelector<HTMLElement>('[data-testid="fx-spark"]'));
    if (width < 380) {
      for (const s of sparks) await expect(!s || !s.checkVisibility()).toBe(true);
    } else {
      for (const s of sparks) await expect(s?.checkVisibility(), "작은 그래프").toBe(true);
      const lefts = sparks.map((s) => Math.round(rect(s!).left));
      await expect(new Set(lefts).size, `그래프 왼쪽 ${lefts}`).toBe(1);
      for (const s of sparks) await expect(Math.abs(rect(s!).width - 52)).toBeLessThanOrEqual(1);
      for (const s of sparks) await expect(s!.closest('[aria-hidden="true"]')).not.toBeNull();
    }
    // 값 칸도 같은 세로줄 (오른쪽 끝)
    const rights = opens().map((b) => Math.round(rect(b).right));
    await expect(new Set(rights).size).toBe(1);
    await expect(overflowX()).toBeLessThanOrEqual(0);
    await expect(spill(list())).toEqual([]);
  } finally {
    restore?.();
  }
};
const rowsAt = (width: number, wide = false): Story => ({ name: `${width}${wide ? " 넓은 글꼴" : ""} — 지표 네 줄 · 높이 같음 · 그래프 같은 세로줄 · 넘침 없음`, ...custom(width), play: rowsPlay(width, wide) });
export const Row270 = rowsAt(270);
export const Row320 = rowsAt(320);
export const Row339 = rowsAt(339);
export const Row340 = rowsAt(340);
export const Row379 = rowsAt(379);
export const Row380 = rowsAt(380);
export const Row390 = rowsAt(390);
export const Row639 = rowsAt(639);
export const Row270Wide = rowsAt(270, true);
export const Row390Wide = rowsAt(390, true);

/** 받지 못한 지표도 같은 줄 높이 · 아래 위치 그대로 */
const steady = (width: number): Story => ({
  name: `${width} — 일부 · 전부 받지 못해도 줄 높이 · 아래 줄 위치 그대로`,
  ...custom(width),
  play: async () => {
    const before = { heights: opens().map((b) => Math.round(rect(b).height)), below: below() };
    for (const kind of ["partial", "empty", "failed"] as const) {
      await userEvent.click(byId(document.body, `show-${kind}`));
      await waitFor(() => expect(opens()).toHaveLength(4));
      await expect(opens().map((b) => Math.round(rect(b).height)), kind).toEqual(before.heights);
      await expect(Math.abs(below() - before.below), `${kind} 아래 줄`).toBeLessThanOrEqual(1);
      await expect(overflowX()).toBeLessThanOrEqual(0);
      await expect(spill(list())).toEqual([]);
    }
    // 못 받은 값은 지어내지 않음 — 값 칸은 "–"
    await expect(opens()[0].textContent).toContain("–");
  },
});
export const Steady270 = steady(270);
export const Steady390 = steady(390);

/** 640 이상은 목록 없음 · 카드 네 장 그대로 */
const wideLayout = (width: number): Story => ({
  name: `${width} — 목록 · 새 버튼 없음 · 카드 네 장`,
  ...custom(width),
  play: async () => {
    await expect(list().checkVisibility()).toBe(false);
    for (const b of opens()) await expect(b.checkVisibility()).toBe(false);
    await expect(cards()).toHaveLength(4);
    for (const c of cards()) await expect(c.checkVisibility()).toBe(true);
  },
});
export const Wide640 = wideLayout(640);
export const Wide1280 = wideLayout(1280);

// ── 시트
const open = async (card: string) => {
  const button = opens().find((b) => b.dataset.card === card)!;
  button.scrollIntoView({ block: "center" });
  await userEvent.click(button);
  await waitFor(() => expect(sheet()).toBeVisible());
  return button;
};
const closedBack = async (button: HTMLElement) => {
  await waitFor(() => expect(maybeSheet()).toBeNull());
  await waitFor(() => expect(button).toHaveFocus());
  await expect(button).toHaveAttribute("aria-expanded", "false");
};

const sheetPlay = (card: string, title: string): Play => async () => {
  const before = below();
  const button = await open(card);
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(sheet()).toHaveAttribute("role", "dialog");
  await expect(sheet()).toHaveTextContent(title);
  await expect(sheet().querySelectorAll('[data-testid="fx-chart"]')).toHaveLength(1); // 그 카드의 원래 그래프 하나
  await waitFor(() => expect(byId(document.body, "fx-sheet-close")).toHaveFocus());
  await expect(rect(byId(document.body, "fx-sheet-close")).height).toBeGreaterThanOrEqual(43);
  await finishAnimations();
  // 끝 숫자 · 눈금 · 값 글자가 시트 안
  const box = rect(sheet());
  const out = [...sheet().querySelectorAll<HTMLElement>(".fxd-end, .fxd-tick, .fxd-cap, [data-testid='fx-end']")].filter((e) => e.checkVisibility() && (rect(e).left < box.left - 0.5 || rect(e).right > box.right + 0.5)).map((e) => e.textContent);
  await expect(out, "시트 밖으로 나간 숫자").toEqual([]);
  await expect(spill(sheet())).toEqual([]);
  // 달을 짚으면 말풍선 · 원/달러 · 시트 안
  const { userEvent: real } = await import("vitest/browser");
  const plot = sheet().querySelector<HTMLElement>('[data-testid="fx-plot"]')!;
  if (plot.checkVisibility()) {
    await real.hover(plot);
    await waitFor(() => expect(sheet().querySelector('[data-testid="fx-tip"]')).not.toBeNull());
    const tip = sheet().querySelector<HTMLElement>('[data-testid="fx-tip"]')!;
    await expect(tip.textContent).toMatch(/원\/달러 1,490원$/);
    await expect(rect(tip).left).toBeGreaterThanOrEqual(box.left - 1);
    await expect(rect(tip).right).toBeLessThanOrEqual(box.right + 1);
    await real.unhover(plot);
  } else {
    // 592 미만의 막대 카드는 세로 그래프 대신 가로 막대 줄 (말풍선 없음)
    await expect(sheet().querySelectorAll('[data-testid="fx-row"]').length).toBeGreaterThan(0);
  }
  const result = await axe.run(sheet());
  await expect(result.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  await expect(overflowX()).toBeLessThanOrEqual(0);
  await userEvent.click(byId(document.body, "fx-sheet-close"));
  await closedBack(button);
  await expect(Math.abs(below() - before), "시트를 열고 닫은 뒤 아래 줄").toBeLessThanOrEqual(1);
};
const sheetAt = (width: number, i: number): Story => ({ name: `${width} — ${TITLES[i]} 시트 · 제목 · 그래프 · 말풍선(원/달러) · 끝 숫자가 시트 안 · 접근성 · ✕ 로 닫으면 초점이 줄로`, ...custom(width), play: sheetPlay(IDS[i], TITLES[i]) });
export const Sheet390Rate = sheetAt(390, 0);
export const Sheet390Account = sheetAt(390, 1);
export const Sheet390Portfolio = sheetAt(390, 2);
export const Sheet390Inflation = sheetAt(390, 3);
export const Sheet270Rate = sheetAt(270, 0);
export const Sheet270Account = sheetAt(270, 1);
export const Sheet270Portfolio = sheetAt(270, 2);
export const Sheet270Inflation = sheetAt(270, 3);

const way = (how: "backdrop" | "escape"): Story => ({
  name: `시트 · ${how === "backdrop" ? "바깥" : "Esc"} 로 닫힘 (말풍선이 떠 있어도) · 초점이 줄로`,
  play: async () => {
    const button = await open("rate-gap");
    const { userEvent: real } = await import("vitest/browser");
    const plot = sheet().querySelector<HTMLElement>('[data-testid="fx-plot"]')!;
    await real.hover(plot);
    await waitFor(() => expect(sheet().querySelector('[data-testid="fx-tip"]')).not.toBeNull());
    if (how === "backdrop") await userEvent.click(byId(document.body, "fx-sheet-backdrop"));
    else await userEvent.keyboard("{Escape}");
    await closedBack(button);
  },
});
export const SheetBackdrop = way("backdrop");
export const SheetEscape = way("escape");

export const SheetReset: Story = {
  name: "시트 · 닫았다 다시 열면 고른 달 없음",
  play: async () => {
    const button = await open("inflation");
    const { userEvent: real } = await import("vitest/browser");
    const plot = sheet().querySelector<HTMLElement>('[data-testid="fx-plot"]')!;
    await real.hover(plot);
    await waitFor(() => expect(sheet().querySelector('[data-testid="fx-tip"]')).not.toBeNull());
    await userEvent.keyboard("{Escape}");
    await closedBack(button);
    await open("inflation");
    await finishAnimations();
    await expect(sheet().querySelector('[data-testid="fx-tip"]')).toBeNull();
  },
};

export const SheetKeys: Story = {
  name: "시트 · 키보드 화살표로 달 이동 · 시트 밖 카드와 섞이지 않음",
  play: async () => {
    await open("rate-gap");
    await finishAnimations();
    const chart = sheet().querySelector<HTMLElement>('[data-testid="fx-chart"]')!;
    chart.focus();
    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() => expect(sheet().querySelectorAll('[data-testid="fx-tip"]')).toHaveLength(1));
    // 접은 카드(숨김)의 말풍선은 떠도 보이지 않고 시트가 닫히면 모두 사라짐
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(maybeSheet()).toBeNull());
    await expect([...document.querySelectorAll('[data-testid="fx-tip"]')].filter((t) => (t as HTMLElement).checkVisibility())).toHaveLength(0);
  },
};

// ── 서버가 만든 HTML 에도 접은 카드 네 장의 값이 있음
export const ServerHtml: Story = {
  name: "서버 HTML · 카드 네 장과 값 · 목록 네 줄 · 시트는 닫힌 채 없음",
  play: async () => {
    const html = renderToStaticMarkup(<FxDrivers view={VIEWS.full} />);
    const dom = new DOMParser().parseFromString(html, "text/html");
    await expect(dom.querySelectorAll('[data-testid="fx-card"]')).toHaveLength(4);
    const values = [...dom.querySelectorAll('[data-testid="fx-card"] [data-testid="fx-value"]')].map((e) => e.textContent ?? "");
    await expect(values).toHaveLength(4);
    await expect(values[0]).toMatch(/0\.75/);
    await expect(values.slice(1)).toEqual(["120", "9", "2.1"]);
    await expect(dom.querySelectorAll('[data-testid="fx-open"]')).toHaveLength(4);
    await expect(dom.querySelector('[data-testid="fx-sheet"]')).toBeNull();
  },
};

// 592 ~ 639 — 시트 안 막대 카드는 세로 막대 · 짚으면 말풍선(원/달러) · 592 미만은 가로 막대 줄 (위 시트 스토리)
const barsSheet = (card: string): Story => ({
  name: `592 — ${card === "current-account" ? "경상수지" : "외국인 증권투자"} 시트는 세로 막대 · 말풍선에 원/달러 · 시트 안`,
  ...custom(592),
  play: async () => {
    await open(card);
    await finishAnimations();
    await expect([...sheet().querySelectorAll('[data-testid="fx-bar"]')].filter((b) => (b as HTMLElement).checkVisibility())).toHaveLength(13);
    const { userEvent: real } = await import("vitest/browser");
    const plot = sheet().querySelector<HTMLElement>('[data-testid="fx-plot"]')!;
    await real.hover(plot);
    await waitFor(() => expect(sheet().querySelector('[data-testid="fx-tip"]')).not.toBeNull());
    const tip = sheet().querySelector<HTMLElement>('[data-testid="fx-tip"]')!;
    await expect(tip.textContent).toMatch(/원\/달러 1,4\d\d원$/);
    await expect(rect(tip).right).toBeLessThanOrEqual(rect(sheet()).right + 1);
    await real.unhover(plot);
  },
});
export const SheetBars592Account = barsSheet("current-account");
export const SheetBars592Portfolio = barsSheet("foreign-portfolio");
