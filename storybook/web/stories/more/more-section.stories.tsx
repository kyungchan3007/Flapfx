// 작업 0641 (#932) — 휴대폰 "더 보기" 묶음 (구현 전에는 FAIL 이 정상)
//   sdd "4. 더 보기 묶음": shared/more/more-section.tsx 의 MoreSection({ children }) · MoreRow({ id, title, note, children })
//   testid more-section · more-row(data-row=id) · 시트 more-{id} · 접는 칸 [data-phone-fold] · 640 이상은 묶음 없음
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { MoreRow, MoreSection } from "@/shared/more/more-section";
import { byId, lines, overflowX, rect } from "../_play/page";
import { at, custom } from "../_play/viewport";

const LONG = "아주 긴 제목이라 좁은 화면에서는 한 줄에 다 들어가지 않는 줄입니다";

const meta = {
  title: "운영/more/더 보기 묶음",
  parameters: { layout: "fullscreen" },
  render: () => (
    <main>
      <div style={{ height: 500 }}>앞 내용</div>
      <MoreSection>
        <MoreRow id="week" title="요일별 가격" note="어느 요일이 싼지">
          <p data-testid="week-body">요일별 내용</p>
        </MoreRow>
        <MoreRow id="long" title={LONG} note={`${LONG} — 설명`}>
          <p data-testid="long-body">긴 내용</p>
        </MoreRow>
      </MoreSection>
      <div data-phone-fold data-testid="fold">
        접은 칸의 글
      </div>
      <div style={{ height: 900 }}>뒤 내용</div>
    </main>
  ),
} satisfies Meta;
export default meta;
type Story = StoryObj;
type Play = NonNullable<Story["play"]>;

const section = () => byId(document.body, "more-section");
const rows = () => [...section().querySelectorAll<HTMLButtonElement>('[data-testid="more-row"]')];
const q = (id: string) => document.querySelector<HTMLElement>(`[data-testid="${id}"]`);

const shape: Play = async () => {
  await waitFor(() => expect(section()).toBeVisible());
  const title = section().querySelector("h2")!;
  await expect([section().tagName, title.textContent, section().getAttribute("aria-labelledby")]).toEqual(["SECTION", "더 보기", title.id]);
  await expect(rows().map((r) => r.dataset.row)).toEqual(["week", "long"]);
  for (const r of rows()) {
    await expect(r.closest("li")).not.toBeNull();
    await expect([r.getAttribute("aria-haspopup"), r.getAttribute("aria-expanded")]).toEqual(["dialog", "false"]);
    await expect(rect(r).height).toBeGreaterThanOrEqual(60);
    await expect(lines(r), "제목 · 설명 각각 한 줄").toBe(2);
    await expect(rect(r).right).toBeLessThanOrEqual(window.innerWidth);
  }
  await expect(q("week-body"), "열기 전에는 그리지 않음").toBeNull();
  await expect(overflowX()).toBeLessThanOrEqual(0);
};
export const Phone270: Story = { name: "270 · 긴 글도 한 줄", globals: at(270), play: shape };
export const Phone390: Story = { name: "390 · 줄 모양", globals: at(390), play: shape };

const sheet = (close: () => Promise<void>): Play => async () => {
  await waitFor(() => expect(section()).toBeVisible());
  const row = rows()[0]!;
  row.scrollIntoView({ block: "center" });
  const place = () => [document.documentElement.scrollHeight, Math.round(window.scrollY), Math.round(rect(row).top)];
  const before = place();
  await userEvent.click(row);
  await waitFor(() => expect(q("more-week")).toBeVisible());
  await expect(row.getAttribute("aria-expanded")).toBe("true");
  await expect(q("more-week")!.textContent).toContain("요일별 가격");
  await expect(q("week-body")).toBeVisible();
  await waitFor(() => expect(q("more-week")!.contains(document.activeElement)).toBe(true));
  await close();
  await waitFor(() => expect(q("more-week")).toBeNull());
  await waitFor(() => expect(row).toHaveFocus());
  await expect(row.getAttribute("aria-expanded")).toBe("false");
  await expect(place(), "페이지 높이 · 위치 그대로").toEqual(before);
};
export const Escape: Story = { name: "390 · 누르면 시트 · Esc 로 닫으면 그 줄로 초점", globals: at(390), play: sheet(async () => void (await userEvent.keyboard("{Escape}"))) };
export const Close: Story = { name: "270 · ✕ 로 닫기", globals: at(270), play: sheet(async () => void (await userEvent.click(q("more-week-close")!))) };

export const Fold: Story = {
  name: "390 · 접는 칸은 안 보이지만 글은 남아 있음",
  globals: at(390),
  play: async () => {
    await waitFor(() => expect(section()).toBeVisible());
    await expect(byId(document.body, "fold")).not.toBeVisible();
    await expect(byId(document.body, "fold").textContent).toContain("접은 칸의 글");
  },
};

export const Wide640: Story = {
  name: "640 · 묶음 없음 · 접는 칸은 보임",
  ...custom(640),
  play: async () => {
    await waitFor(() => expect(section()).toBeInTheDocument());
    await expect(section()).not.toBeVisible();
    await expect(byId(document.body, "fold")).toBeVisible();
  },
};
