// 나라 사이드바 · 시트 — e2e country-sidebar 에서 옮김 (작업 0508)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { fullMotion } from "../_play/motion";
import { byId, overflowX, rect } from "../_play/page";
import { custom } from "../_play/viewport";
import { Prices, onPrices } from "./page";

const meta = {
  title: "운영/prices/나라 사이드바",
  globals: custom(1440).globals,
  parameters: { layout: "fullscreen", ...custom(1440).parameters },
  beforeEach: onPrices("/prices"),
  render: () => <Prices />,
} satisfies Meta;
export default meta;

type Story = StoryObj;

const doc = () => document.body;
const id = (name: string) => byId(doc(), name);
const maybe = (name: string) => document.querySelector<HTMLElement>(`[data-testid="${name}"]`);
const links = () => [...id("price-bands").querySelectorAll<HTMLElement>('[data-testid="price-band-link"]')];
const side = () => id("country-sidebar");
const shown = () => Boolean(maybe("country-sidebar")?.checkVisibility({ checkVisibilityCSS: true }));
// 휴대폰은 목록이 접혀 있어 노선으로 준비를 봄 (작업 0643)
const ready = () => waitFor(() => expect(id(window.innerWidth < 640 ? "route-section" : "price-bands")).toBeVisible());
async function openAt(i = 0) {
  await ready();
  const link = links()[i];
  link.scrollIntoView({ block: "center" });
  link.click();
  await waitFor(() => expect(shown()).toBe(true));
  return link;
}
const closed = () => waitFor(() => expect(shown()).toBe(false), { timeout: 4000 });
const escape = async () => {
  await userEvent.keyboard("{Escape}");
  await closed();
};

export const Wide: Story = {
  name: "1440 · 420px · 본문 밀어냄 · 초점 · Esc",
  play: async () => {
    await ready();
    const before = rect(id("price-bands")).width;
    let link = await openAt(2);
    await waitFor(() => expect(Math.abs(rect(side()).right - window.innerWidth)).toBeLessThanOrEqual(1));
    await expect(Math.abs(rect(side()).width - 420)).toBeLessThanOrEqual(1);
    await expect(rect(side()).top).toBeLessThanOrEqual(1);
    await expect(rect(side()).height).toBeGreaterThanOrEqual(window.innerHeight - 1);
    await waitFor(() => expect(rect(id("price-bands")).right).toBeLessThanOrEqual(rect(side()).left + 1));
    await expect(rect(id("price-bands")).left).toBeGreaterThanOrEqual(0);
    for (const l of links()) if (rect(l).width > 0) await expect(rect(l).right).toBeLessThanOrEqual(rect(side()).left + 1);
    await expect(overflowX()).toBeLessThanOrEqual(0);
    await expect(side().contains(document.activeElement)).toBe(true);
    await escape();
    await expect(link).toHaveFocus();
    await waitFor(() => expect(Math.abs(rect(id("price-bands")).width - before)).toBeLessThanOrEqual(1));

    link = await openAt(2);
    await userEvent.click(id("country-side-close"));
    await closed();
    await expect(link).toHaveFocus();

    await openAt(0);
    await userEvent.click(id("country-side-crumb"));
    await escape();
  },
};

const visibleDetail = () => [...document.querySelectorAll<HTMLElement>('[data-testid="route-card-detail"]')].filter((e) => e.checkVisibility({ checkVisibilityCSS: true }));
export const FromRoute: Story = {
  name: "노선 카드 버튼으로 열기 · 초점 복귀",
  play: async () => {
    await ready();
    await waitFor(() => expect(visibleDetail()).toHaveLength(1));
    const detail = visibleDetail()[0];
    const href = detail.getAttribute("href")!;
    await expect(href).toMatch(/^\/prices\/[A-Z]{3}$/);
    detail.scrollIntoView({ block: "center" });
    const path = window.location.pathname;
    detail.click();
    await waitFor(() => expect(shown()).toBe(true));
    await expect(window.location.pathname).toBe(path);
    await expect(id("country-side-detail").getAttribute("href")!.replace(/\/$/, "")).toBe(href);
    await expect(side()).toHaveAccessibleName(expect.stringMatching(/\S/));
    // 좁은 화면(1023 이하)은 막이 있는 시트 · 넓은 화면은 막 없음
    await expect(maybe("country-side-backdrop") !== null).toBe(window.innerWidth < 1024);
    await escape();
    await expect(detail).toHaveFocus();
  },
};

export const Sheet: Story = {
  name: "900 시트 · 78% · 막 · 바깥 닫힘",
  ...custom(900),
  play: async () => {
    // 휴대폰은 목록이 접혀 있어 노선의 "자세히 보기" 로 엶 (작업 0643)
    if (window.innerWidth < 640) {
      await ready();
      await waitFor(() => expect(visibleDetail()).toHaveLength(1));
      visibleDetail()[0].scrollIntoView({ block: "center" });
      visibleDetail()[0].click();
      await waitFor(() => expect(shown()).toBe(true));
    } else await openAt(0);
    await waitFor(() => expect(Math.abs(rect(side()).bottom - window.innerHeight)).toBeLessThanOrEqual(1));
    await expect(rect(side()).width).toBeGreaterThanOrEqual(window.innerWidth - 1);
    await expect(Math.abs(rect(side()).height - window.innerHeight * 0.78)).toBeLessThanOrEqual(2);
    await expect(id("country-side-backdrop")).toBeVisible();
    for (let i = 0; i < 30; i++) {
      await userEvent.tab();
      await expect(side().contains(document.activeElement)).toBe(true);
    }
    await expect(side().scrollWidth - side().clientWidth).toBeLessThanOrEqual(0);
    await expect(overflowX()).toBeLessThanOrEqual(0);
    await userEvent.click(document.elementFromPoint(window.innerWidth / 2, 10)!);
    await closed();
  },
};

export const Edge1024: Story = {
  name: "1024 는 사이드바 · 막 없음",
  ...custom(1024),
  play: async () => {
    await openAt(0);
    await expect(maybe("country-side-backdrop")).toBeNull();
    await waitFor(() => expect(Math.abs(rect(side()).width - 420)).toBeLessThanOrEqual(1));
    await escape();
  },
};
export const Edge1023: Story = {
  name: "1023 은 시트 · 막 있음",
  ...custom(1023),
  play: async () => {
    await openAt(0);
    await expect(id("country-side-backdrop")).toBeVisible();
    await waitFor(() => expect(Math.abs(rect(side()).width - 1023)).toBeLessThanOrEqual(1));
    await escape();
  },
};
export const Sheet375: Story = { ...Sheet, name: "375 시트 · 78% · 막 · 바깥 닫힘", ...custom(375) };
export const FromRoute375: Story = { ...FromRoute, name: "375 · 노선 카드 버튼으로 열기 · 초점 복귀", ...custom(375) };

// e2e country-sidebar 에서 옮김 (작업 0510)
const moving = () => document.getAnimations().filter((a) => a.playState === "running" && Number(a.effect!.getComputedTiming().duration) > 1 && a.effect!.getComputedTiming().iterations !== Infinity);
export const OpenReduced: Story = {
  name: "움직임 줄이기 — 열자마자 최종 크기 · 닫으면 바로",
  play: async () => {
    await openAt(1);
    await expect(moving()).toHaveLength(0);
    await expect(Math.abs(rect(side()).width - 420)).toBeLessThanOrEqual(1);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(shown()).toBe(false), { timeout: 300 });
  },
};
export const OpenMoving: Story = {
  name: "움직임 있음 — 2초 안에 내용이 보이고 · 닫으면 2초 안에 사라지며 누른 링크로 초점",
  beforeEach: () => {
    const back = [fullMotion(), onPrices("/prices")()];
    return () => back.reverse().forEach((f) => f?.());
  },
  play: async () => {
    const link = await openAt(1);
    await waitFor(() => expect(id("country-side-crumb")).toBeVisible(), { timeout: 2000 });
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(shown()).toBe(false), { timeout: 2000 });
    await waitFor(() => expect(link).toHaveFocus());
  },
};
