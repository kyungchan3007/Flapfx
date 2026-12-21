// 작업 0629 (#909) — 공통 "자세히 보기" 시트 부품(DetailSheet · SheetButton) 자체의 동작: 열림 · 제목 · ✕ · 바깥 · Esc · 초점 · aria-expanded 유무 · 270 넘침 · 접근성
//   화면별 스토리(flights/mobile-detail · currencies/fx-list · browse-brief)가 이미 보는 화면 안 동작은 되풀이하지 않음
import type { Meta, StoryObj } from "@storybook/react-vite";
import axe from "axe-core";
import { expect, userEvent, waitFor } from "storybook/test";
import { DetailSheet, SheetButton } from "@/shared/sheet/detail-sheet";
import { useChipSheet } from "@/shared/sheet/use-chip-sheet";
import { finishAnimations } from "../../../ui/stories/_play/clock";
import { byId, overflowX, rect } from "../_play/page";
import { at, custom } from "../_play/viewport";

/** open 을 넘기면 aria-expanded 를 달고 · 안 넘기면(둘러보기 버튼) 달지 않음 */
function Demo({ withOpen, long }: { withOpen: boolean; long?: boolean }) {
  const sheet = useChipSheet();
  return (
    <div className="p-5">
      <SheetButton sheet={withOpen ? sheet : { btnRef: sheet.btnRef, show: sheet.show }} testId="demo-open">
        열기
      </SheetButton>
      <DetailSheet sheet={sheet} id="demo-sheet" title="자세히 보기 제목">
        {long ? (
          <>
            <button type="button">첫 항목</button>
            {Array.from({ length: 60 }, (_, i) => (
              <p key={i}>내용 {i + 1}줄</p>
            ))}
          </>
        ) : (
          <p>시트 안 내용</p>
        )}
      </DetailSheet>
    </div>
  );
}

const meta = { title: "운영/sheet/자세히 보기 시트", parameters: { layout: "fullscreen" }, globals: at(390), render: () => <Demo withOpen /> } satisfies Meta;
export default meta;
type Story = StoryObj;

const id = (name: string) => byId(document.body, name);
const maybe = () => document.querySelector<HTMLElement>('[data-testid="demo-sheet"]');
const open = async () => {
  await userEvent.click(id("demo-open"));
  await waitFor(() => expect(id("demo-sheet")).toBeVisible());
};
const closed = async (focusBack = true) => {
  await waitFor(() => expect(maybe()).toBeNull());
  if (focusBack) await waitFor(() => expect(id("demo-open")).toHaveFocus());
};

export const Opened: Story = {
  name: "열림 · 제목이 이름 · 열린 버튼 aria-expanded · 초점은 ✕ · ✕ 높이 44 이상",
  play: async () => {
    await expect(maybe()).toBeNull(); // 닫힌 동안은 그리지 않음
    await expect(id("demo-open")).toHaveAttribute("aria-haspopup", "dialog");
    await expect(id("demo-open")).toHaveAttribute("aria-expanded", "false");
    await open();
    await expect(id("demo-sheet")).toHaveAttribute("role", "dialog");
    await expect(id("demo-sheet")).toHaveAccessibleName("자세히 보기 제목");
    await expect(id("demo-sheet")).toHaveTextContent("시트 안 내용");
    await expect(id("demo-open")).toHaveAttribute("aria-expanded", "true");
    await waitFor(() => expect(id("demo-sheet-close")).toHaveFocus());
    await expect(id("demo-sheet-close")).toHaveAccessibleName("닫기");
    await expect(rect(id("demo-sheet-close")).height).toBeGreaterThanOrEqual(43);
  },
};

const LABEL = { close: "✕", backdrop: "바깥", escape: "Esc" } as const;
const closing = (how: keyof typeof LABEL): Story => ({
  name: `${LABEL[how]} 로 닫힘 · 초점이 연 버튼으로 · aria-expanded 닫힘`,
  play: async () => {
    await open();
    if (how === "close") await userEvent.click(id("demo-sheet-close"));
    else if (how === "backdrop") await userEvent.click(id("demo-sheet-backdrop"));
    else await userEvent.keyboard("{Escape}");
    await closed();
    await expect(id("demo-open")).toHaveAttribute("aria-expanded", "false");
  },
});
export const CloseByButton = closing("close");
export const CloseByBackdrop = closing("backdrop");
export const CloseByEscape = closing("escape");

export const Reopen: Story = {
  name: "닫았다 다시 열 수 있음 · 시트 하나만 그려짐",
  play: async () => {
    for (let i = 0; i < 2; i++) {
      await open();
      await expect(document.querySelectorAll('[data-testid="demo-sheet"]')).toHaveLength(1);
      await userEvent.keyboard("{Escape}");
      await closed();
    }
  },
};

export const FocusTrap: Story = {
  name: "열린 동안 Tab · Shift+Tab 초점이 시트 안에 갇힘",
  play: async () => {
    await open();
    for (let i = 0; i < 6; i++) {
      await userEvent.tab();
      await expect(id("demo-sheet").contains(document.activeElement)).toBe(true);
    }
    await userEvent.tab({ shift: true });
    await expect(id("demo-sheet").contains(document.activeElement)).toBe(true);
  },
};

export const WithoutOpen: Story = {
  name: "open 을 넘기지 않은 SheetButton 은 aria-expanded 를 달지 않음 (열린 동안에도) · 닫으면 초점은 그대로 돌아옴",
  render: () => <Demo withOpen={false} />,
  play: async () => {
    await expect(id("demo-open")).toHaveAttribute("aria-haspopup", "dialog");
    await expect(id("demo-open").hasAttribute("aria-expanded")).toBe(false);
    await open();
    await expect(id("demo-open").hasAttribute("aria-expanded")).toBe(false);
    await userEvent.keyboard("{Escape}");
    await closed();
    await expect(id("demo-open").hasAttribute("aria-expanded")).toBe(false);
  },
};

export const Accessible: Story = {
  name: "열린 시트 접근성 (모든 규칙 · 움직임이 끝난 뒤)",
  play: async () => {
    await open();
    await finishAnimations();
    const result = await axe.run(id("demo-sheet"));
    await expect(result.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  },
};

export const LongContent: Story = {
  name: "내용이 길면 시트는 화면 80% 안에서 안쪽이 스크롤 · 머리(제목 · ✕)는 그대로",
  render: () => <Demo withOpen long />,
  play: async () => {
    await open();
    await finishAnimations();
    const sheet = id("demo-sheet");
    await expect(rect(sheet).height).toBeLessThanOrEqual(window.innerHeight * 0.8 + 1);
    const body = sheet.querySelector<HTMLElement>("[data-scroll-ok]")!;
    await expect(body.scrollHeight).toBeGreaterThan(body.clientHeight + 1);
    const head = rect(sheet.querySelector("[data-side-head]")!).top;
    body.scrollTop = 200;
    await expect(rect(sheet.querySelector("[data-side-head]")!).top).toBe(head);
    await expect(rect(id("demo-sheet-close")).top).toBeGreaterThanOrEqual(rect(sheet).top);
  },
};

const fits = (width: number): Story => ({
  name: `${width} — 넘침 없음 · 시트가 화면 폭 안 · 제목 · ✕ 가 보임`,
  ...custom(width),
  play: async () => {
    await open();
    await finishAnimations();
    const sheet = rect(id("demo-sheet"));
    await expect(sheet.left).toBeGreaterThanOrEqual(-1);
    await expect(sheet.right).toBeLessThanOrEqual(window.innerWidth + 1);
    await expect(rect(id("demo-sheet-close")).right).toBeLessThanOrEqual(sheet.right + 1);
    await expect(overflowX()).toBeLessThanOrEqual(0);
  },
});
export const Fit270 = fits(270);
export const Fit320 = fits(320);
export const Fit1280 = fits(1280);
