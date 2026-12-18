import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import type { Facts } from "@/shared/facts/facts";
import { FactsCard } from "@/shared/facts/facts-card";
import { at } from "../_play/viewport";

const meta = {
  title: "운영/facts/FactsCard",
  // 쓰는 화면처럼 파란(어두운) 바탕 위에 — 글래스 칸 · 띠
  decorators: [
    (Story) => (
      <div data-surface="dark" className="bg-surface p-4 text-fg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta;
export default meta;

type Story = StoryObj;

const facts: Facts = { title: "일본 도쿄", rateText: "912원", perText: "100엔", tenKValue: "1,096", tenKUnit: "엔", priceText: "한국보다 8% 낮음", position: 24, positionText: "90일 중 낮은 편", medianText: "930원", fxNote: null };
const missing: Facts = { ...facts, rateText: null, perText: null, tenKValue: null, tenKUnit: null, priceText: null, position: null, positionText: null, medianText: null };

export const Default: Story = {
  name: "기본",
  render: () => <FactsCard id="hero" facts={facts} mine link={{ href: "#", text: "자세히 보기" }} />,
};
export const Empty: Story = {
  name: "빈 값",
  render: () => <FactsCard id="hero" facts={missing} />,
};
export const Missing: Story = {
  name: "오류",
  render: () => <FactsCard id="country" facts={missing} note="환율을 받지 못했습니다" />,
};

// 폭에 따라 배치가 달라지는 곳은 경계 폭 스토리를 따로 둠 — 실행기가 폭을 돌지 않음 (작업 0513)
export const Default270: Story = { ...Default, name: "기본 · 270", globals: at(270) };
export const Default1280: Story = { ...Default, name: "기본 · 1280", globals: at(1280) };
export const Missing1280: Story = { ...Missing, name: "오류 · 1280", globals: at(1280) };

// 휴대폰에서 아래 링크는 보이는 글(20px)보다 넓게 눌림 — 누르는 높이 44px (작업 0613)
export const LinkTapArea: Story = {
  ...Default,
  name: "휴대폰 · 링크 누르는 높이 44px",
  globals: at(390),
  play: async ({ canvasElement }) => {
    await document.fonts.ready;
    const link = within(canvasElement).getByTestId("hero-fact-link");
    link.scrollIntoView({ block: "center" });
    const r = link.getBoundingClientRect();
    const [x, y] = [r.left + r.width / 2, r.top + r.height / 2];
    for (const dy of [-21, 0, 21]) await expect(document.elementFromPoint(x, y + dy), `가운데에서 ${dy}px`).toBe(link);
    // 덧칸(44px)이 카드 밖으로 나가지 않음
    const card = within(canvasElement).getByTestId("hero-facts").getBoundingClientRect();
    await expect(y - 22).toBeGreaterThanOrEqual(card.top);
    await expect(y + 22).toBeLessThanOrEqual(card.bottom);
  },
};
