// 접은 폴드 270 폭 — 직구 제목과 요약 상자 사이 (작업 0511 · #666 12번)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { inMore } from "../_play/fold";
import { byId, rect, spill } from "../_play/page";
import { at, custom } from "../_play/viewport";
import { Calc } from "./calc";

const meta = {
  title: "운영/calc/접은 폴드 270",
  parameters: { layout: "fullscreen" },
  globals: at(270),
  render: () => <Calc />,
} satisfies Meta;
export default meta;

type Story = StoryObj;

const id = (name: string) => byId(document.body, name);

// 24px 는 359 미만(접은 폴드 · max-[359px])에서만 · 360 이상은 운영 그대로 42px (12-08 사용자 결정 · 적용 폭 정리)
const titleGap = (want: number): Story["play"] => async () => {
  await waitFor(() => expect(id("calc-summary")).toBeVisible());
  const title = document.getElementById("calc-title")!;
  await waitFor(() => expect(Math.abs(rect(id("calc-summary")).top - rect(title).bottom - want)).toBeLessThanOrEqual(3));
};
export const TitleGap: Story = { name: "제목 아래끝 ~ 요약 상자 24 @design", play: titleGap(24) };
export const TitleGap358: Story = { name: "358 · 제목 아래끝 ~ 요약 상자 24 @design", ...custom(358), play: titleGap(24) };
export const TitleGap360: Story = { name: "360 · 제목 아래끝 ~ 요약 상자 42 그대로 @design", ...custom(360), play: titleGap(42) };
export const TitleGap390: Story = { name: "390 · 제목 아래끝 ~ 요약 상자 42 그대로 @design", globals: at(390), play: titleGap(42) };

export const TitleGapWide: Story = {
  name: "1280 · 첫 면 아래 여백 그대로 @design",
  globals: at(1280),
  play: async () => {
    await waitFor(() => expect(document.getElementById("calc-title")).toBeVisible());
    await expect(getComputedStyle(document.getElementById("calc-title")!.closest("section")!).paddingBottom).toBe("196px");
  },
};

export const Reaudit: Story = {
  name: "수입 물가 지표 한 칸 · 과세환율 글자판은 상자 안 (4번)",
  play: async () => {
    await waitFor(() => expect(id("more-section")).toBeVisible());
    const root = await inMore("import"); // 휴대폰은 수입물가가 시트 안 (작업 0643)
    const kpi = [...root.querySelectorAll<HTMLElement>('[data-testid="import-kpi"]')];
    await expect(kpi.length).toBeGreaterThan(1);
    await expect(new Set(kpi.map((e) => Math.round(rect(e).left))).size).toBe(1);
    for (const cell of kpi) await expect(spill(cell)).toEqual([]);
    const [board, box] = [rect(byId(root, "customs-board")), rect(byId(root, "customs-section"))];
    await expect(board.left).toBeGreaterThanOrEqual(box.left - 1);
    await expect(board.right).toBeLessThanOrEqual(box.right + 1);
  },
};

const kpiColumns = async () => {
  await waitFor(() => expect(id("import-price-section")).toBeInTheDocument());
  const root = await inMore("import");
  const kpi = [...root.querySelectorAll<HTMLElement>('[data-testid="import-kpi"]')];
  return { kpi, columns: new Set(kpi.map((e) => Math.round(rect(e).left))).size };
};
export const Reaudit320: Story = {
  name: "320 · 수입 물가 지표 두 칸 그대로 · 칸 안 (4번 경계)",
  globals: at(320),
  play: async () => {
    const { kpi, columns } = await kpiColumns();
    await expect(columns).toBe(2);
    for (const cell of kpi) await expect(spill(cell)).toEqual([]);
  },
};
export const ReauditWide: Story = {
  name: "1280 · 수입 물가 지표는 세로 한 줄 그대로",
  globals: at(1280),
  play: async () => {
    await expect((await kpiColumns()).columns).toBe(1);
  },
};
