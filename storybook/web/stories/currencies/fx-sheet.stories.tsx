// 작업 0629 (#908) — 휴대폰 지표 시트 안 그래프: 끝 값 · 눈금 · 기준 달 표시 · 높이 160px · 받지 못함 · 누름 (fx-drivers.stories 의 휴대폰 카드 확인을 시트 안으로 옮김)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { FxDrivers } from "@/features/currencies/fx-drivers/fx-drivers";
import { fxDriversView } from "@/features/currencies/fx-drivers/fx-drivers-view";
import { INPUT, RATES, TODAY } from "@/features/currencies/fx-drivers/fx-drivers.fixture";
import { finishAnimations } from "../../../ui/stories/_play/clock";
import { byId, lines, overflowX, rect, spill } from "../_play/page";
import { custom } from "../_play/viewport";

const meta = { title: "운영/currencies/지표 시트 안 그래프(휴대폰)", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj;

// 자료 — fx-drivers.stories 와 같은 모양 (작업 0595)
const rates = (list: number[]) => {
  const values = Array.from({ length: 12 }, () => 100);
  for (const [i, r] of list.entries()) values.push(values[i] * (1 + r / 100));
  return values.map((value, i) => ({ period: new Date(Date.UTC(2024, 9 + i, 1)).toISOString().slice(0, 7), value }));
};
const KR = [2.0, 2.0, 2.2, 2.6, 3.1, 3.2, 2.8, 3.1, 3.0, 2.9, 3.0, 2.9];
const US = [2.4, 2.4, 3.3, 3.8, 4.3, 3.5, 3.4, 3.4, 3.5, 3.6, 3.5, 3.7];
const LAST_TWO: Record<number, number> = { 0: 50400, 1: 61300 };
const REAL = fxDriversView(
  { ...INPUT, krCpi: rates([...KR, 2.8, 2.7]), usCpi: rates(US), usRate: INPUT.usRate.slice(0, -2), currentAccount: INPUT.currentAccount.map((p, i, a) => ({ ...p, value: LAST_TWO[a.length - 1 - i] ?? p.value })) },
  RATES,
  TODAY,
);
const TIE = fxDriversView({ ...INPUT, krCpi: rates([...KR, 2.8, 2.7]), usCpi: rates([...US.slice(0, -1), 2.9]) }, RATES, TODAY);
const SAME = fxDriversView({ ...INPUT, krCpi: rates(KR), usCpi: rates(US) }, RATES, TODAY);
const PARTIAL = fxDriversView({ ...INPUT, usRate: null, currentAccount: null }, RATES, TODAY);
type View = typeof REAL;

const sheet = () => byId(document.body, "fx-sheet");
const cardIn = () => byId(sheet(), "fx-card");
const all = (id: string, root: Element) => [...root.querySelectorAll<HTMLElement>(`[data-testid="${id}"]`)];
const textRect = (el: Element) => {
  const range = document.createRange();
  range.selectNodeContents(el);
  return range.getBoundingClientRect();
};
const hit = (a: DOMRect, b: DOMRect) => a.left < b.right - 0.5 && a.right > b.left + 0.5 && a.top < b.bottom - 0.5 && a.bottom > b.top + 0.5;

async function openSheet(id: string) {
  const button = document.querySelector<HTMLElement>(`[data-testid="fx-open"][data-card="${id}"]`)!;
  button.scrollIntoView({ block: "center" });
  await userEvent.click(button);
  await waitFor(() => expect(sheet()).toBeVisible());
  await finishAnimations();
  await document.fonts.ready;
}
async function closeSheet() {
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(document.querySelector('[data-testid="fx-sheet"]')).toBeNull());
}

// 기준 달(두 나라 모두 값이 있는 달) 뒤 점선 · 안내선 · 달 글자 — 카드 하나
const monthLabel = (c: HTMLElement) => [...all("fx-plot", c)[0].querySelectorAll<HTMLElement>("*")].find((e) => !e.children.length && /^\d{1,2}월$/.test(e.textContent!.trim()) && e.getBoundingClientRect().width > 0);
const dashed = (c: HTMLElement) => [...c.querySelectorAll<SVGPathElement>('[data-testid="fx-plot"] svg path')].filter((p) => getComputedStyle(p).strokeDasharray !== "none" && getComputedStyle(p).fill === "none");
const marked = (c: HTMLElement, month: string): string[] => {
  const bad: string[] = [];
  const label = monthLabel(c);
  if (!label) return [`기준 달 글자 '${month}' 없음`];
  if (label.textContent!.trim() !== month) bad.push(`기준 달 글자 '${label.textContent}'`);
  if (!label.closest('[aria-hidden="true"]')) bad.push("기준 달 글자가 접근성 트리에 읽힘");
  const plot = rect(all("fx-plot", c)[0]);
  const r = textRect(label);
  const dots = all("fx-end", c).map((e) => rect(e.previousElementSibling!));
  const guideX = dots[0].left + dots[0].width / 2;
  if (Math.abs(r.left - guideX - 4) > 2) bad.push(`기준 달 글자가 안내선에서 ${(r.left - guideX).toFixed(1)}px`);
  if (r.top < plot.top - 3 || r.top > plot.top + 8 || r.right > rect(sheet()).right) bad.push("기준 달 글자가 그래프 위 끝이 아님");
  const others = [...c.querySelectorAll<HTMLElement>(".fxd-end, .fxd-tick, .fxd-fact *, .fxd-dot")].filter((e) => e !== label && !e.contains(label));
  for (const o of others) if (hit(r, o.matches(".fxd-dot") ? rect(o) : textRect(o))) bad.push(`기준 달 글자가 '${o.textContent || "점"}' 에 겹침`);
  const tail = dashed(c);
  if (!tail.length) bad.push("점선 없음");
  for (const p of tail) {
    if (getComputedStyle(p).opacity !== "0.45") bad.push(`점선 opacity ${getComputedStyle(p).opacity}`);
    if (Math.abs(p.getBoundingClientRect().left - guideX) > 1.5) bad.push("점선이 기준 달에서 시작하지 않음");
    if (!p.closest('[aria-hidden="true"]')) bad.push("점선이 접근성 트리에 읽힘");
  }
  for (const d of c.querySelectorAll(".fxd-dot")) if (rect(d).left + rect(d).width / 2 > guideX + 1) bad.push("기준 달 뒤에 점");
  return bad;
};

/** 시트 안 카드 하나의 배치 — 눈금 · 끝 값 · 막대 값이 시트 안 · 겹침 없음 (기능 · 높이는 아래 Height 스토리가 따로 @design) */
async function layoutOf(): Promise<string[]> {
  const c = cardIn();
  const box = rect(sheet());
  const plotEl = all("fx-plot", c)[0];
  const plot = rect(plotEl);
  const bad: string[] = [];
  const inside = (r: DOMRect) => r.left >= box.left - 0.5 && r.right <= box.right + 0.5;
  for (const t of c.querySelectorAll<HTMLElement>(".fxd-tick")) {
    if (!t.checkVisibility()) continue;
    const r = textRect(t);
    if (!inside(r) || r.right > plot.left + 0.5 || lines(t) !== 1) bad.push(`눈금 '${t.textContent}'`);
  }
  const ends = all("fx-end", c).filter((e) => e.checkVisibility());
  for (const v of ends) {
    const r = textRect(v);
    if (!inside(r) || lines(v) !== 1) bad.push(`값 '${v.textContent}' 시트 밖 · 줄바꿈`);
  }
  if (ends.length === 2) {
    const [a, b] = ends.map(textRect);
    const dots = ends.map((e) => rect(e.previousElementSibling!));
    const mid = (r: DOMRect) => r.top + r.height / 2;
    if (hit(a, b) && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2) bad.push("끝 값 두 글자 겹침");
    const apart = Math.abs(mid(dots[0]) - mid(dots[1])) >= Math.max(a.height, b.height) + 4;
    [a, b].forEach((r, k) => {
      if (r.left < plot.right - 0.5) bad.push(`끝 값 '${ends[k].textContent}' 그래프 안 (${Math.round(plot.right - r.left)}px)`);
      if (apart && Math.abs(mid(r) - mid(dots[k])) > 2) bad.push(`끝 값 '${ends[k].textContent}' 점 높이에서 ${Math.round(Math.abs(mid(r) - mid(dots[k])))}px`);
    });
  }
  const cap = c.querySelector<HTMLElement>(".fxd-cap");
  if (cap?.checkVisibility() && !inside(textRect(cap))) bad.push(`막대 값 '${cap.textContent}' 시트 밖`);
  if (spill(sheet()).length) bad.push(`시트 밖으로 나감: ${spill(sheet()).join(" | ")}`);
  return bad;
}

const fitted = (width: number, view: View, what: string, cards: string[] = ["rate-gap", "inflation"], month?: string): Story => ({
  name: `${width} — ${what} · 시트 안 선 카드 끝 값 · 눈금 · 겹침 없음`,
  ...custom(width),
  render: () => <FxDrivers view={view} />,
  play: async () => {
    for (const id of cards) {
      await openSheet(id);
      await expect(await layoutOf(), id).toEqual([]);
      if (id === "inflation" && month) await expect(marked(cardIn(), month), "기준 달 표시").toEqual([]);
      await expect(overflowX()).toBeLessThanOrEqual(0);
      await closeSheet();
    }
  },
});
export const Fit270 = fitted(270, REAL, "운영 모양", undefined, "9월");
export const Fit320 = fitted(320, REAL, "운영 모양", undefined, "9월");
export const Fit390 = fitted(390, REAL, "운영 모양", undefined, "9월");
export const Fit639 = fitted(639, REAL, "운영 모양", ["rate-gap", "inflation", "current-account", "foreign-portfolio"], "9월");
export const Tie270 = fitted(270, TIE, "끝 값이 같음");
export const Tie390 = fitted(390, TIE, "끝 값이 같음");

/** 시트 안 그래프 높이 160px — 디자인 값만 따로 */
const height = (width: number): Story => ({
  name: `${width} — 시트 안 그래프 높이 160px @design`,
  ...custom(width),
  render: () => <FxDrivers view={REAL} />,
  play: async () => {
    for (const id of ["rate-gap", "inflation", "current-account", "foreign-portfolio"]) {
      await openSheet(id);
      const plot = all("fx-plot", cardIn())[0];
      if (plot.checkVisibility()) await expect(Math.abs(rect(plot).height - 160), id).toBeLessThanOrEqual(0.5);
      await closeSheet();
    }
  },
});
export const Height270 = height(270);
export const Height390 = height(390);
export const Height639 = height(639);

const unmarked = (width: 390 | 270): Story => ({
  name: `${width} — 같은 달에 끝나면 시트 안에도 기준 달 글자 · 점선 없음`,
  ...custom(width),
  render: () => <FxDrivers view={SAME} />,
  play: async () => {
    await openSheet("inflation");
    const c = cardIn();
    await expect(all("fx-end", c)).toHaveLength(2);
    await expect(monthLabel(c)).toBeUndefined();
    await expect(dashed(c)).toEqual([]);
    await expect(c.querySelectorAll("path.fxd-line")).toHaveLength(2);
  },
});
export const Same390 = unmarked(390);
export const Same270 = unmarked(270);

const missing = (width: number): Story => ({
  name: `${width} — 받지 못한 지표의 시트 · "자료를 받지 못했습니다" 한 줄 · 값을 지어내지 않음 · 넘침 없음`,
  ...custom(width),
  render: () => <FxDrivers view={PARTIAL} />,
  play: async () => {
    for (const id of ["rate-gap", "current-account"]) {
      await openSheet(id);
      const c = cardIn();
      // 592 미만의 막대 카드는 가로 막대 줄 자리(fx-rows-empty)에 같은 알림
      const bars = id === "current-account" && window.innerWidth < 592;
      const note = all(bars ? "fx-rows-empty" : "fx-missing", c)[0];
      await expect(note, id).toBeVisible();
      await expect(note.textContent).toContain(bars ? "받지 못" : "자료를 받지 못했습니다");
      if (!bars) await expect(note.textContent).toBe("자료를 받지 못했습니다");
      await expect(lines(note), id).toBe(1);
      await expect(all("fx-value", c)[0].textContent ?? "").not.toMatch(/\d/);
      await expect(c.textContent).not.toContain("발표 전");
      if (id === "rate-gap") await expect(c.textContent).toContain("미국 미수신");
      await expect(spill(sheet()), id).toEqual([]);
      await expect(overflowX()).toBeLessThanOrEqual(0);
      await closeSheet();
    }
  },
});
export const Missing270 = missing(270);
export const Missing390 = missing(390);

export const Press390: Story = {
  name: "390 — 시트 안 그래프를 눌러도 말풍선 (원/달러)",
  ...custom(390),
  render: () => <FxDrivers view={REAL} />,
  play: async () => {
    const { userEvent: real } = await import("vitest/browser");
    for (const id of ["rate-gap", "inflation"]) {
      await openSheet(id);
      const plot = all("fx-plot", cardIn())[0];
      await real.click(plot);
      await waitFor(() => expect(all("fx-tip", sheet()).filter((t) => t.checkVisibility())).toHaveLength(1));
      const tip = all("fx-tip", sheet())[0];
      await expect(tip.textContent).toMatch(/원\/달러 1,490원$/);
      await expect(rect(tip).left).toBeGreaterThanOrEqual(rect(sheet()).left - 1);
      await expect(rect(tip).right).toBeLessThanOrEqual(rect(sheet()).right + 1);
      await closeSheet();
    }
  },
};
