import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { SlideIn } from "@hav/ui/motion/slide-in";
import { allowMotion } from "../_play/clock";

const meta = { title: "범용/motion/SlideIn" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <SlideIn from="up"><p>미끄러져 들어오는 글</p></SlideIn>,
};

// 아래는 e2e common-design 에서 옮김 (작업 0510) — 화면 아래에 두었다가 스크롤해 들임
const below = () => (
  <>
    <div style={{ height: "150vh" }} />
    <div data-testid="home">
      <SlideIn from="left">
        <p>미끄러져 들어오는 글</p>
      </SlideIn>
    </div>
    <div style={{ height: "100vh" }} />
  </>
);
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const slide = () => document.querySelector<HTMLElement>('[data-testid="slide-in"]')!;
const offset = () => slide().getBoundingClientRect().left - document.querySelector('[data-testid="home"]')!.getBoundingClientRect().left;

export const Still: Story = {
  name: "움직임 줄이기 — 처음부터 제자리",
  render: below,
  play: async () => {
    await waitFor(() => expect(slide()).toBeInTheDocument());
    slide().scrollIntoView();
    for (let i = 0; i < 5; i++) {
      await expect(Math.abs(offset())).toBeLessThanOrEqual(1);
      await expect(slide().getAnimations()).toHaveLength(0);
      await wait(60);
    }
    window.scrollTo(0, 0);
  },
};

export const FromLeft: Story = {
  name: "들어올 때 왼쪽에서 시작해 제자리 — 다시 들어와도 다시 움직이지 않음 @design",
  beforeEach: () => {
    window.scrollTo(0, 0);
    return allowMotion();
  },
  render: below,
  play: async () => {
    await waitFor(() => expect(slide()).toBeInTheDocument());
    slide().scrollIntoView();
    await waitFor(() => expect(slide().getAnimations().length).toBeGreaterThan(0), { timeout: 3000 });
    await expect(offset()).toBeLessThan(-1);
    await wait(1200);
    await expect(Math.abs(offset())).toBeLessThanOrEqual(1);
    await expect(getComputedStyle(slide()).opacity).toBe("1");
    window.scrollTo(0, 0);
    await wait(100);
    slide().scrollIntoView();
    await wait(100);
    await expect(slide().getAnimations()).toHaveLength(0);
    window.scrollTo(0, 0);
  },
};
