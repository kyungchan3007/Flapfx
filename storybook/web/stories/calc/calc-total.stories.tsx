// 직구 합계 · 안내 줄 · 요약 띠 — e2e calc-total-note · calc-big-total 에서 옮김 (작업 0508)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { byId, overflowX, rect, round } from "../_play/page";
import { at } from "../_play/viewport";
import { Calc, enter, slot } from "./calc";

const meta = { title: "운영/calc/합계", parameters: { layout: "fullscreen" }, render: () => <Calc /> } satisfies Meta;
export default meta;

type Story = StoryObj;

const NOTE = "아래 금액은 물건 값입니다 · 관세율을 넣으면 합계로 바뀝니다";

// 합계 안내 줄이 56px 칸 안 · 흰 점 없음 · 상태를 바꿔도 결과 머리 · 아래 칸 · 입력 카드가 그대로
const stable = (longAmount: boolean): Story["play"] => async ({ canvasElement: c }) => {
  await enter(c, "400", "");
  const note = [...byId(c, "calc-tag-top").querySelectorAll("p")].find((p) => p.textContent === NOTE)!;
  const cell = rect(note.parentElement!);
  await expect(round(cell.height)).toBe(56);
  await expect(rect(note).top).toBeGreaterThanOrEqual(cell.top - 1);
  await expect(rect(note).bottom).toBeLessThanOrEqual(cell.bottom + 1);

  await enter(c, "400", "8");
  const dots = [...byId(c, "calc-tag-top").querySelectorAll("*")].filter((e) => {
    const cs = getComputedStyle(e);
    const r = rect(e);
    return cs.position === "absolute" && r.width > 0 && Math.abs(r.width - 12) < 1 && Math.abs(r.height - 12) < 1 && parseFloat(cs.borderTopLeftRadius) >= 6;
  });
  await expect(dots).toHaveLength(0);

  const rows: number[][] = [];
  // 아주 긴 금액은 넓은 화면만 — 391 이하의 같은 확인은 e2e calc-big-total 에 남김 (작업 0508 대응표)
  const states = [["100", ""], ["400", "8"], ["400", ""], ["", ""], ...(longAmount ? [["999999", "8"]] : [])];
  for (const [price, duty] of states) {
    await enter(c, price, duty);
    const top = rect(byId(c, "calc-tag-top"));
    rows.push([top.height, rect(byId(c, "calc-tag-bottom")).top - top.top, rect(byId(c, "calc-input")).height]);
    await expect(overflowX()).toBeLessThanOrEqual(0);
  }
  for (const row of rows) for (const [i, v] of row.entries()) await expect(Math.abs(v - rows[0][i])).toBeLessThanOrEqual(1);
};

export const Wide: Story = { name: "넓은 화면 · 안내 줄과 고정 크기", globals: at(1280), play: stable(true) };
export const Phone: Story = { name: "휴대폰 · 안내 줄과 고정 크기", globals: at(390), play: stable(false) };

// 휴대폰 요약 띠: 높이 56px 고정 · 긴 금액도 잘리지 않음 · 가로 넘침 없음
const summary: Story["play"] = async ({ canvasElement: c }) => {
  for (const [price, duty] of [["100", ""], ["400", "8"], ["400", ""], ["999999", "8"], ["999999", ""], ["700000", ""], ["", ""], ["abc", ""]] as const) {
    await enter(c, price, duty);
    const line = byId(c, "calc-summary");
    await expect(round(rect(line).height)).toBe(56);
    await expect(line.scrollHeight - line.clientHeight).toBeLessThanOrEqual(0);
    await expect(line.scrollWidth - line.clientWidth).toBeLessThanOrEqual(0);
    await expect(overflowX()).toBeLessThanOrEqual(0);
  }
};
export const Summary390: Story = { name: "요약 띠 390", globals: at(390), play: summary };
export const Summary375: Story = { name: "요약 띠 375", globals: at(375), play: summary };
export const Summary270: Story = { name: "요약 띠 270", globals: at(270), play: summary };

export const LongTotal: Story = {
  name: "휴대폰 · 합계 13자면 28px",
  globals: at(390),
  play: async ({ canvasElement: c }) => {
    await enter(c, "700000", "8");
    // 고정 환율(1,390원)이라 물건 값은 12자 이하 · 합계는 13자
    await expect(slot(c, "price")!.dataset.final!.length).toBeLessThanOrEqual(12);
    await expect(slot(c, "big")!.dataset.final!.length).toBeGreaterThan(12);
    await expect(getComputedStyle(slot(c, "big")!).fontSize).toBe("28px");
    await expect(overflowX()).toBeLessThanOrEqual(0);
  },
};
