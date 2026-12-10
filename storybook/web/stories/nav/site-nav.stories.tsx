import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";
import { SiteNav } from "@/shared/nav/site-nav";
import { lines, overflowX, rect } from "../_play/page";
import { at, custom } from "../_play/viewport";

const meta = { title: "운영/nav/SiteNav" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <SiteNav page="currencies" />,
};

// 폭에 따라 배치가 달라지는 곳은 경계 폭 스토리를 따로 둠 — 실행기가 폭을 돌지 않음 (작업 0513)
export const Default1280: Story = { ...Default, name: "기본 · 1280", globals: at(1280) };

// 작업 0539 (#743) — 메뉴 여섯 항목: 데스크톱 한 줄 · 휴대폰 펼침 · 넘침 없음 · 높이 그대로 · 키보드 순서
const LABELS = ["여행 타이밍", "오늘 환율", "통화", "여행 물가", "예산 여행지", "직구 계산"];
type Play = NonNullable<Story["play"]>;

const header = () => document.querySelector("header")!;
const links = () => [...header().querySelectorAll<HTMLAnchorElement>("ul a")];
const logo = () => header().querySelector<HTMLAnchorElement>('nav > a[href="/"]')!;
const inside = async () => {
  await expect(overflowX()).toBeLessThanOrEqual(0);
  for (const a of links()) {
    await expect(lines(a), a.textContent!).toBe(1);
    await expect(rect(a).left, a.textContent!).toBeGreaterThanOrEqual(0);
    await expect(rect(a).right, a.textContent!).toBeLessThanOrEqual(window.innerWidth);
  }
};
const budgetCurrent = async () => {
  await expect(links().map((a) => a.textContent)).toEqual(LABELS);
  await expect(links().filter((a) => a.getAttribute("aria-current") === "page").map((a) => a.textContent)).toEqual(["예산 여행지"]);
};
/** 앞 칸에서 Tab 을 눌러 메뉴를 보이는 순서대로 지남 */
const tabs = async (from: HTMLElement) => {
  from.focus();
  for (const label of LABELS) {
    await userEvent.tab();
    await expect(document.activeElement?.textContent).toBe(label);
  }
};

const desktop: Play = async () => {
  await budgetCurrent();
  await inside();
  await expect(new Set(links().map((a) => Math.round(rect(a).top))).size, "한 줄").toBe(1);
  await expect(rect(links()[0]).left, "로고와 겹치지 않음").toBeGreaterThanOrEqual(rect(logo()).right);
  await expect(Math.round(rect(header()).height)).toBe(72);
  await tabs(logo());
};
const phone: Play = async () => {
  const button = header().querySelector<HTMLButtonElement>("button")!;
  const before = Math.round(rect(header()).height);
  await userEvent.click(button);
  await budgetCurrent();
  await inside();
  await expect(Math.round(rect(header()).height), "펼쳐도 높이 그대로").toBe(before);
  const tops = links().map((a) => rect(a).top);
  await expect(tops).toEqual([...tops].sort((a, b) => a - b));
  await tabs(button);
};

const budget = (name: string, view: object, play: Play): Story => ({ name, ...view, render: () => <SiteNav page="budget" />, play });
export const Phone270 = budget("메뉴 여섯 — 270 펼침", { globals: at(270) }, phone);
export const Phone390 = budget("메뉴 여섯 — 390 펼침", { globals: at(390) }, phone);
export const Phone639 = budget("메뉴 여섯 — 639 펼침", custom(639), phone);
export const Desk640 = budget("메뉴 여섯 — 640 한 줄", custom(640), desktop);
export const Desk700 = budget("메뉴 여섯 — 700 한 줄", custom(700), desktop);
export const Desk768 = budget("메뉴 여섯 — 768 한 줄", { globals: at(768) }, desktop);
export const Desk1280 = budget("메뉴 여섯 — 1280 한 줄", { globals: at(1280) }, desktop);
export const Desk1600 = budget("메뉴 여섯 — 1600 한 줄", custom(1600), desktop);
