// 화면 맨 아래 자주 묻는 질문 구역 (작업 0620) — 여행 타이밍 · 예산 · 직구가 함께 씀
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { FaqSection } from "@/shared/faq/faq-section";
import { faqSection, faqWorks } from "../_play/faq";
import { at } from "../_play/viewport";

const ITEMS = [
  { q: "첫 번째 질문인가요?", a: "첫 번째 답입니다. 좁은 화면에서는 여러 줄로 접힐 만큼 긴 글을 넣어 둡니다.", open: true },
  { q: "두 번째 질문인가요?", a: "두 번째 답입니다.", open: true },
  { q: "세 번째 질문은 접혀 있나요?", a: "세 번째 답입니다.", open: false },
];

const meta = {
  title: "운영/faq/자주 묻는 질문 구역",
  component: FaqSection,
  args: { id: "story-faq", title: "자주 묻는 질문", items: ITEMS },
} satisfies Meta<typeof FaqSection>;
export default meta;
type Story = StoryObj<typeof meta>;

const works = async () => {
  await faqWorks("story-faq", ITEMS);
  await expect(faqSection("story-faq")!.getAttribute("aria-labelledby")).toBe("story-faq");
};
export const Default: Story = { name: "기본 — 앞 둘 펼침", play: works };
export const Narrow: Story = { name: "270 · 넘침 없음", globals: at(270), play: works };
export const Empty: Story = {
  name: "문항이 없으면 그리지 않음",
  args: { items: [] },
  play: async () => {
    await expect(faqSection("story-faq")).toBeNull();
  },
};
