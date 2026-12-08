// 없는 주소 화면 — 안내판 · 제목 · 설명 · 넘어가는 움직임. e2e error-screens 1번에서 옮김 (작업 0510) · 움직임은 멈춰 놓고 원하는 시각으로 옮겨 봄
//   404 상태 번호는 apps/web/worker/index.test.ts
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import NotFound, { metadata } from "@/app/not-found";
import { cssMotion } from "../_play/motion";
import { at } from "../_play/viewport";

const meta = { title: "운영/errors/없는 주소", parameters: { layout: "fullscreen" }, render: () => <NotFound /> } satisfies Meta;
export default meta;
type Story = StoryObj;

const cells = (c: Element) => [...c.querySelectorAll<HTMLElement>('[data-testid="error-board-cell"]')];
const chars = (c: Element) => cells(c).map((e) => e.innerText);
const anims = (c: Element) => cells(c).flatMap((e) => e.getAnimations({ subtree: true }));
const places = (c: Element) => [c.querySelector("main h1")!, ...c.querySelectorAll("main a")].map((e) => Math.round(e.getBoundingClientRect().top * 10) / 10);

export const Content: Story = {
  name: "안내판 4 0 4(장식) · 제목 하나 · 설명 · 검색 제외",
  play: async ({ canvasElement: c }) => {
    const board = c.querySelectorAll('[data-testid="error-board"]');
    await expect(board).toHaveLength(1);
    await expect(board[0]).toHaveAttribute("aria-hidden", "true");
    await expect(chars(c)).toEqual(["4", "0", "4"]);
    const h1 = c.querySelectorAll("h1");
    await expect(h1).toHaveLength(1);
    await expect(h1[0]!.innerText.replace(/\s+/g, " ").trim()).toBe("찾는 페이지가 없습니다");
    await expect(c.querySelector("main")).toHaveTextContent("주소가 바뀌었거나 잘못 입력되었을 수 있습니다.");
    await expect(metadata.title).toMatch(/없는 페이지/);
    await expect(metadata.robots).toEqual({ index: false });
  },
};

export const FlipOnce: Story = {
  name: "처음 한 번만 넘어가고 3.5초 안에 끝남 · 넘어가는 동안 제목 · 링크 자리 고정",
  beforeEach: () => cssMotion(),
  play: async ({ canvasElement: c }) => {
    await expect(chars(c)).toEqual(["4", "0", "4"]);
    const list = anims(c);
    await expect(list).toHaveLength(3);
    for (const a of list) {
      const t = a.effect!.getComputedTiming();
      await expect(t.iterations).toBe(1);
      await expect(Number(t.endTime)).toBeLessThanOrEqual(3500);
    }
    list.forEach((a) => a.pause());
    const seen: number[][] = [];
    for (const ms of [0, 100, 300, 700, 3500]) {
      list.forEach((a) => (a.currentTime = ms));
      seen.push(places(c));
    }
    await expect(seen[0]!.length).toBeGreaterThan(1);
    for (const s of seen) await expect(s).toEqual(seen[0]);
    list.forEach((a) => a.finish());
    await expect(anims(c).filter((a) => a.playState === "running")).toHaveLength(0);
    await expect(chars(c)).toEqual(["4", "0", "4"]);
  },
};

export const Reduced: Story = {
  name: "움직임 줄이기 — 애니메이션 없이 바로 최종 모양",
  play: async ({ canvasElement: c }) => {
    await expect(window.matchMedia("(prefers-reduced-motion: reduce)").matches).toBe(true);
    await expect(anims(c).filter((a) => a.playState === "running")).toHaveLength(0);
    await expect(chars(c)).toEqual(["4", "0", "4"]);
  },
};

// 폭에 따라 배치가 달라지는 곳은 경계 폭 스토리를 따로 둠 — 실행기가 폭을 돌지 않음 (작업 0513)
export const Content1280: Story = { ...Content, name: "안내판 4 0 4(장식) · 제목 하나 · 설명 · 검색 제외 · 1280", globals: at(1280) };
export const FlipOnce1280: Story = { ...FlipOnce, name: "처음 한 번만 넘어가고 3.5초 안에 끝남 · 넘어가는 동안 제목 · 링크 자리 고정 · 1280", globals: at(1280) };
