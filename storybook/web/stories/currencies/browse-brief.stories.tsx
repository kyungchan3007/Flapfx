// 통화 화면 휴대폰 — 둘러보기 표는 접고 "더 보기" 시트에서 모든 통화를 봄 (작업 0643 · 전의 "앞 5줄 + 모두 보기"(0629)는 없앰)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { codes } from "../_fixtures/currencies";
import { closeMore, openMore } from "../_play/more";
import { byId, overflowX } from "../_play/page";
import { at } from "../_play/viewport";
import { CurrencyPage, onPath } from "./page";

const meta = { title: "운영/currencies/둘러보기 시트(휴대폰)", parameters: { layout: "fullscreen" }, globals: at(390), beforeEach: onPath("/currencies/USD"), render: () => <CurrencyPage code="USD" /> } satisfies Meta;
export default meta;
type Story = StoryObj;

const doc = () => document.body;
const rows = () => [...byId(doc(), "currency-list").querySelectorAll<HTMLElement>('[data-testid="currency-row"]')];
const shownRows = () => rows().filter((r) => r.checkVisibility());
const sheetRows = (sheet: Element) => [...sheet.querySelectorAll<HTMLElement>('[data-testid="currency-row"]')].filter((r) => r.checkVisibility());

export const InSheet: Story = {
  name: "390 · 본문에는 표 없음 · 둘러보기 시트에 모든 통화 · 넘침 없음",
  play: async () => {
    await waitFor(() => expect(byId(doc(), "more-section")).toBeVisible());
    await expect(shownRows()).toHaveLength(0);
    const sheet = await openMore("browse");
    await expect(sheetRows(sheet)).toHaveLength(codes.length);
    await expect(overflowX()).toBeLessThanOrEqual(0);
    await closeMore("browse");
  },
};
