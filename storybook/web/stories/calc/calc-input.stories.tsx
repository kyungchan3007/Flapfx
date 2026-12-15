// 직구 입력 칸 · 보내는 곳 · 오류 연결 · 결과 알림 — e2e calc-redesign 에서 옮김 (작업 0508)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { colorIn } from "../_play/color";
import { byId, rect } from "../_play/page";
import { at } from "../_play/viewport";
import { Calc } from "./calc";

const meta = { title: "운영/calc/입력", parameters: { layout: "fullscreen" }, globals: at(1280), render: () => <Calc /> } satisfies Meta;
export default meta;

type Story = StoryObj;

const field = (c: Element, selector: string) => c.querySelector<HTMLInputElement>(selector)!;
const fill = async (el: HTMLInputElement, text: string) => {
  await userEvent.clear(el);
  if (text) await userEvent.type(el, text);
};
/** aria-describedby 가 가리키는 글 중 눈에 보이는 것 */
const described = (el: Element) =>
  (el.getAttribute("aria-describedby") ?? "")
    .split(/\s+/)
    .map((id) => document.getElementById(id))
    .filter((n): n is HTMLElement => !!n && n.getClientRects().length > 0 && getComputedStyle(n).visibility !== "hidden")
    .map((n) => n.innerText)
    .join(" ");

const routeCards: Story["play"] = async ({ canvasElement: c }) => {
  const group = within(c).getByRole("radiogroup", { name: "보내는 곳" });
  const radios = within(group).getAllByRole("radio");
  await expect(radios).toHaveLength(2);
  await expect(group.textContent).toContain("미국 · 목록 · 200달러");
  await expect(group.textContent).toContain("그 밖 나라 · 150달러");
  await expect(group.textContent).not.toContain("150달러 · 150달러");
  await expect(radios[0]).toBeChecked();
  const cards = [...group.querySelectorAll("label")];
  const [a, b] = cards.map(rect);
  await expect(b.top).toBeGreaterThanOrEqual(a.bottom - 1);
  const dark = colorIn(cards[0], "var(--hav-fg)");
  await expect(getComputedStyle(cards[0]).borderTopColor).toBe(dark);
  await expect(getComputedStyle(cards[1]).borderTopColor).not.toBe(dark);
  const dot = byId(cards[0], "route-dot");
  await expect(dot).toBeVisible();
  await expect(rect(dot).left).toBeGreaterThan(a.left + a.width * 0.8);
  radios[0].focus();
  await userEvent.keyboard("{ArrowDown}");
  await expect(radios[1]).toBeChecked();
  await waitFor(() => expect(byId(c, "calc-limit-bar").textContent).toContain("한도 $150"));
  await userEvent.click(radios[0]);
  await waitFor(() => expect(byId(c, "calc-limit-bar").textContent).toContain("한도 $200"));
};
export const Route: Story = { name: "보내는 곳 두 줄 선택지 · 화살표 키", play: routeCards };
export const RoutePhone: Story = { name: "보내는 곳 두 줄 선택지 · 휴대폰", globals: at(390), play: routeCards };

const inputShape: Story["play"] = async ({ canvasElement: c }) => {
  const price = field(c, "#price");
  const dark = colorIn(price.parentElement!, "var(--hav-fg)");
  const blue = colorIn(price.parentElement!, "var(--hav-cheap)");
  const rest = getComputedStyle(price);
  await expect(rest.borderTopColor).not.toBe(dark);
  await expect(rect(price).height).toBeGreaterThanOrEqual(52);
  await expect(parseFloat(rest.borderTopLeftRadius)).toBeGreaterThanOrEqual(12);
  price.focus();
  await waitFor(() => expect(getComputedStyle(price).borderTopColor).toBe(blue));
  const focused = getComputedStyle(price);
  await expect((focused.outlineStyle !== "none" && parseFloat(focused.outlineWidth) > 0) || focused.boxShadow !== "none").toBe(true);
};
export const InputShape: Story = { name: "입력 칸 모양 · 초점 표시", play: inputShape };
export const InputShapePhone: Story = { name: "입력 칸 모양 · 휴대폰", globals: at(390), play: inputShape };

export const Announce: Story = {
  name: "결과 알림은 숨은 한 줄",
  play: async ({ canvasElement: c }) => {
    await expect(c.querySelectorAll('[data-testid="calc-result"][aria-live], [data-testid="calc-result"] [aria-live]')).toHaveLength(0);
    await expect(c.querySelectorAll('[data-testid="calc-announce"]')).toHaveLength(1);
    const say = byId(c, "calc-announce");
    await expect(say).toHaveAttribute("aria-live", "polite");
    await expect(say).toHaveAttribute("aria-atomic", "true");
    await expect(say).toHaveClass("sr-only");
    await waitFor(() => expect(say.textContent).toBe("면세 한도 안 · 세금 없음 · $20 더 사도 면세")); // 작업 0572: 뒤에 남은 금액 문장
    await fill(field(c, "#price"), "350");
    await fill(field(c, "#duty"), "8");
    await waitFor(() => expect(say.textContent).toMatch(/^모두 합쳐 예상 [\d,]+원 · \$150 줄이면 면세$/));
    const total = say.textContent!.replace("모두 합쳐 예상 ", "").replace(/원 · .*$/, "");
    await expect([...byId(c, "calc-result").querySelectorAll("dl > div")].at(-1)!.textContent).toContain(total);
    await fill(field(c, "#price"), "0");
    await waitFor(() => expect(say.textContent).toBe("물건 값은 0보다 커야 합니다"));
    await fill(field(c, "#price"), "");
    await waitFor(() => expect(say.textContent).not.toMatch(/\d/));
  },
};

const invalid: Story["play"] = async ({ canvasElement: c }) => {
  const price = field(c, "#price");
  await fill(price, "350");
  await fill(field(c, "#duty"), "8");
  const heights = () => ["calc-input", "calc-result"].map((id) => Math.round(rect(byId(c, id)).height));
  const base = heights();
  await fill(price, "0");
  await expect(price).toHaveAttribute("aria-invalid", "true");
  await expect(described(price)).toContain("물건 값은 0보다 커야 합니다");
  await expect(c.querySelectorAll('#price[aria-invalid="true"], #shipping[aria-invalid="true"], #duty[aria-invalid="true"]')).toHaveLength(1);
  for (const [i, h] of heights().entries()) await expect(Math.abs(h - base[i])).toBeLessThanOrEqual(1);
  await fill(price, "350");
  await expect(price).not.toHaveAttribute("aria-invalid", "true");
  await expect(described(price)).not.toContain("물건 값은 0보다 커야 합니다");
};
export const Invalid: Story = { name: "잘못된 값 · 오류 연결", play: invalid };
export const InvalidPhone: Story = { name: "잘못된 값 · 휴대폰", globals: at(390), play: invalid };

export const AddedItemInvalid: Story = {
  name: "더한 물건 칸의 오류 연결",
  play: async ({ canvasElement: c }) => {
    await userEvent.click(byId(c, "combined-add"));
    const added = within([...c.querySelectorAll<HTMLElement>('[data-testid="combined-item"]')].at(-1)!).getByRole("textbox") as HTMLInputElement;
    await fill(added, "0");
    await expect(added).toHaveAttribute("aria-invalid", "true");
    await expect(described(added)).toContain("물건 값은 0보다 커야 합니다");
    await expect(field(c, "#price")).not.toHaveAttribute("aria-invalid", "true");
    await waitFor(() => expect(byId(c, "calc-announce").textContent).toBe("물건 값은 0보다 커야 합니다"));
  },
};
