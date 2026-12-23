// 화면 맨 아래 자주 묻는 질문 구역 (작업 0620) — 여행 타이밍 · 예산 · 직구가 함께 씀
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, userEvent, waitFor, within } from "storybook/test";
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
export const Default: Story = { name: "1280 · 앞 둘 펼침", globals: at(1280), play: works };
export const Narrow: Story = { name: "270 · 처음부터 모두 닫힘 · 넘침 없음", globals: at(270), play: works };
export const Phone: Story = { name: "390 · 처음부터 모두 닫힘 · 누르면 열림", globals: at(390), play: works };

// 작업 0641 (#932) — 휴대폰 질문 (구현 전에는 FAIL 이 정상)
const details = () => [...faqSection("story-faq")!.querySelectorAll<HTMLDetailsElement>("details")];
const closed = () => waitFor(() => expect(details().map((d) => d.open)).toEqual([false, false, false]));

function Changing() {
  const [n, setN] = useState(1);
  return (
    <>
      <button type="button" onClick={() => setN(2)}>
        문항 바꾸기
      </button>
      <FaqSection id="story-faq" title="자주 묻는 질문" items={ITEMS.map((i) => ({ ...i, q: `${i.q} (${n})` }))} />
    </>
  );
}
export const Changed: Story = {
  name: "390 · 문항이 바뀌어도 새 문항은 닫힌 채",
  globals: at(390),
  render: () => <Changing />,
  play: async ({ canvasElement }) => {
    await closed();
    await userEvent.click(within(canvasElement).getByRole("button", { name: "문항 바꾸기" }));
    await waitFor(() => expect(faqSection("story-faq")!.textContent).toContain("(2)"));
    await closed();
  },
};

export const Boot: Story = {
  name: "390 · 서버 첫 그림(data-boot)과 닫힌 상태의 구역 높이가 같음 · 답 글은 서버 HTML 에 있음",
  globals: at(390),
  play: async () => {
    await closed();
    const live = faqSection("story-faq")!;
    await expect(live.hasAttribute("data-boot")).toBe(false);
    const height = live.getBoundingClientRect().height;
    const html = renderToStaticMarkup(<FaqSection id="story-faq" title="자주 묻는 질문" items={ITEMS} />);
    for (const i of ITEMS) await expect(html).toContain(i.a);
    const host = live.parentElement!.appendChild(document.createElement("div"));
    try {
      host.innerHTML = html.replaceAll("story-faq", "story-faq-boot");
      const boot = host.querySelector("section")!;
      await expect(boot.hasAttribute("data-boot")).toBe(true);
      await expect([...boot.querySelectorAll("details")].map((d) => d.open)).toEqual([true, true, false]);
      await expect(Math.abs(boot.getBoundingClientRect().height - height)).toBeLessThanOrEqual(1);
      for (const a of boot.querySelectorAll("details p")) await expect(a.checkVisibility({ visibilityProperty: true }), "첫 그림에서 답은 안 보임").toBe(false);
    } finally {
      host.remove();
    }
  },
};
export const Empty: Story = {
  name: "문항이 없으면 그리지 않음",
  args: { items: [] },
  play: async () => {
    await expect(faqSection("story-faq")).toBeNull();
  },
};
