import type { Meta, StoryObj } from "@storybook/react-vite";
import { NavBar } from "@hav/ui/layout/nav-bar";
import { expect } from "storybook/test";

const meta = { title: "범용/layout/NavBar" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => <NavBar title="Flapfx" links={[{ href: "#fx", label: "환율", current: true }, { href: "#trip", label: "여행 타이밍" }]} />,
};
export const Empty: Story = {
  name: "빈 값",
  render: () => <NavBar title="Flapfx" links={[]} />,
};

// 폭에 따라 배치가 달라지는 곳은 경계 폭 스토리를 따로 둠 — 실행기가 폭을 돌지 않음 (작업 0513)
export const Default1280: Story = { ...Default, name: "기본 · 1280", globals: { viewport: { value: "w1280", isRotated: false } } };

// 작업 0641 (#932) — phoneMenu={false}: 휴대폰에서 버튼 · 덮개를 그리지 않음 · 링크는 HTML 에 남고 sm 이상에서 한 줄
const LINKS = [{ href: "#fx", label: "환율", current: true }, { href: "#trip", label: "여행 타이밍" }];
const noMenu = (width: 375 | 1280): Story => ({
  name: `phoneMenu=false · ${width}`,
  globals: { viewport: { value: `w${width}`, isRotated: false } },
  render: () => <NavBar title="Flapfx" links={LINKS} phoneMenu={false} />,
  play: async ({ canvasElement }) => {
    const header = canvasElement.querySelector("header")!;
    await expect(header.querySelector("button")).toBeNull();
    const links = [...header.querySelectorAll("ul a")];
    await expect(links.map((a) => a.textContent)).toEqual(["환율", "여행 타이밍"]);
    for (const a of links) await (width === 375 ? expect(a).not.toBeVisible() : expect(a).toBeVisible());
    await expect(Math.round(header.getBoundingClientRect().height)).toBe(width === 375 ? 56 : 72);
  },
});
export const NoPhoneMenu375 = noMenu(375);
export const NoPhoneMenu1280 = noMenu(1280);
